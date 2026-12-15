"""
Production-grade Gemini API Client in Python with:
- Configurable primary and fallback models via environment variables or config
- Exponential backoff with jitter
- Exact server retryDelay parsing (RetryInfo / '21s')
- Cap at 5 attempts
- Retries strictly on 503 (Service Unavailable / MODEL_CAPACITY_EXHAUSTED) and 429 (RESOURCE_EXHAUSTED)
- Automatic fallback from high-demand model to lower-demand model
- Explicit logging of which model served the request
- Clear, user-facing error messages
"""

import os
import time
import json
import random
import logging
import re
from typing import Dict, Any, Optional, Tuple
import requests

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("GeminiClient")

# Configuration resolution
DEFAULT_PRIMARY_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash-high")
DEFAULT_FALLBACK_MODEL = os.environ.get("GEMINI_FALLBACK_MODEL", "gemini-2.5-flash")
MAX_RETRIES = int(os.environ.get("GEMINI_MAX_RETRIES", "5"))
BASE_DELAY_SEC = float(os.environ.get("GEMINI_BASE_DELAY_SEC", "1.0"))
MAX_DELAY_SEC = float(os.environ.get("GEMINI_MAX_DELAY_SEC", "32.0"))


class GeminiNonRetryableError(RuntimeError):
    """Raised when an error is not retryable (e.g. 400 Bad Request, 401 Invalid Auth)."""
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.status_code = status_code


class GeminiCapacityError(RuntimeError):
    """Raised when server model capacity is exhausted (503 / 429)."""
    def __init__(self, message: str, status_code: int = 503, retry_delay_sec: Optional[float] = None):
        super().__init__(message)
        self.status_code = status_code
        self.retry_delay_sec = retry_delay_sec


def parse_retry_delay_seconds(retry_delay_raw: Any) -> Optional[float]:
    """
    Parses Google's retryDelay string or number (e.g., '21s', '21.450s', 21) into float seconds.
    """
    if retry_delay_raw is None:
        return None
    if isinstance(retry_delay_raw, (int, float)):
        return max(0.0, float(retry_delay_raw))
    if isinstance(retry_delay_raw, str):
        cleaned = retry_delay_raw.strip()
        match = re.match(r"^([\d\.]+)\s*s?$", cleaned, re.IGNORECASE)
        if match:
            try:
                return max(0.0, float(match.group(1)))
            except ValueError:
                pass
    return None


def extract_error_details(response: Optional[requests.Response], exception: Optional[Exception] = None) -> Dict[str, Any]:
    """
    Extracts HTTP status code, Google error reason, and server-requested retryDelay.
    """
    status_code = 500
    reason = ""
    retry_delay_sec: Optional[float] = None
    raw_message = str(exception) if exception else ""

    if response is not None:
        status_code = response.status_code
        # Check standard HTTP Retry-After header
        if "Retry-After" in response.headers:
            retry_delay_sec = parse_retry_delay_seconds(response.headers["Retry-After"])

        try:
            err_json = response.json()
            err_obj = err_json.get("error", err_json)
            raw_message = err_obj.get("message", raw_message)
            status_str = err_obj.get("status", "")

            if status_str == "UNAVAILABLE" and status_code == 200:
                status_code = 503
            elif status_str == "RESOURCE_EXHAUSTED" and status_code == 200:
                status_code = 429

            # Inspect details array for RetryInfo
            details = err_obj.get("details", [])
            for detail in details:
                if isinstance(detail, dict):
                    if "retryDelay" in detail:
                        retry_delay_sec = parse_retry_delay_seconds(detail["retryDelay"])
                    if "reason" in detail:
                        reason = detail["reason"]
        except Exception:
            pass

    if "MODEL_CAPACITY_EXHAUSTED" in raw_message:
        reason = "MODEL_CAPACITY_EXHAUSTED"
        if status_code == 500:
            status_code = 503

    return {
        "status_code": status_code,
        "reason": reason,
        "retry_delay_sec": retry_delay_sec,
        "message": raw_message,
    }


def is_retryable_status(status_code: int, reason: str = "") -> bool:
    """
    Strictly retry only on 503 (UNAVAILABLE / MODEL_CAPACITY_EXHAUSTED) and 429 (RESOURCE_EXHAUSTED).
    """
    if status_code in (503, 429):
        return True
    if reason in ("MODEL_CAPACITY_EXHAUSTED", "RATE_LIMIT_EXCEEDED"):
        return True
    return False


def call_gemini_model_with_retry(
    model: str,
    prompt: str,
    api_key: Optional[str] = None,
    max_retries: int = MAX_RETRIES,
    base_delay: float = BASE_DELAY_SEC,
    max_delay: float = MAX_DELAY_SEC,
    session: Optional[requests.Session] = None,
) -> Tuple[str, int]:
    """
    Executes generateContent on a specific model with exponential backoff, jitter,
    and server retryDelay honoring. Capped at max_retries.
    """
    key = api_key or os.environ.get("GEMINI_API_KEY", "")
    if not key:
        raise ValueError("GEMINI_API_KEY is not set in environment or arguments.")

    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 1024},
    }

    sess = session or requests.Session()
    last_error: Optional[Exception] = None

    for attempt in range(1, max_retries + 1):
        try:
            logger.info(f"Attempt {attempt}/{max_retries} for model '{model}'...")
            res = sess.post(endpoint, json=payload, timeout=30.0)

            if res.status_code == 200:
                data = res.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                return text, attempt

            # Non-200 response
            err_details = extract_error_details(res)
            logger.warning(
                f"Attempt {attempt} returned HTTP {err_details['status_code']} ({err_details['reason'] or 'No reason'}). Message: {err_details['message']}"
            )

            if not is_retryable_status(err_details["status_code"], err_details["reason"]):
                raise GeminiNonRetryableError(
                    f"Non-retryable Gemini error ({err_details['status_code']}): {err_details['message']}",
                    err_details["status_code"]
                )

            if attempt >= max_retries:
                raise GeminiCapacityError(
                    f"Exhausted {max_retries} attempts on model '{model}' ({err_details['status_code']}: {err_details['message']})",
                    err_details["status_code"],
                    err_details["retry_delay_sec"]
                )

            # Exponential backoff: min(max_delay, base_delay * 2^(attempt-1))
            exp_delay = min(max_delay, base_delay * (2 ** (attempt - 1)))
            # Add full jitter (0 to 1.0 second)
            jitter = random.uniform(0.0, 1.0)
            sleep_time = exp_delay + jitter

            # Honor server retryDelay if larger
            if err_details["retry_delay_sec"] is not None and err_details["retry_delay_sec"] > 0:
                logger.info(f"Server requested retryDelay: {err_details['retry_delay_sec']}s. Honoring server delay.")
                sleep_time = max(sleep_time, err_details["retry_delay_sec"] + jitter)

            logger.info(f"Sleeping for {sleep_time:.2f}s before attempt {attempt + 1}...")
            time.sleep(sleep_time)

        except requests.RequestException as req_err:
            last_error = req_err
            err_details = extract_error_details(getattr(req_err, "response", None), req_err)
            logger.warning(f"Network error on attempt {attempt}: {err_details['message']}")

            if attempt >= max_retries:
                raise RuntimeError(f"Network failure after {max_retries} attempts: {req_err}") from req_err

            time.sleep(min(max_delay, base_delay * (2 ** (attempt - 1))) + random.uniform(0.0, 1.0))

    if last_error:
        raise last_error
    raise RuntimeError(f"Failed to generate content after {max_retries} attempts.")


def generate_content(
    prompt: str,
    primary_model: Optional[str] = None,
    fallback_model: Optional[str] = None,
    api_key: Optional[str] = None,
    max_retries: int = MAX_RETRIES,
    session: Optional[requests.Session] = None,
) -> Dict[str, Any]:
    """
    Public entrypoint:
    Tries primary model (e.g., gemini-3.8-flash-high).
    If it encounters 503 / 429 / MODEL_CAPACITY_EXHAUSTED and fails after retries,
    falls back to fallback_model (e.g., gemini-2.5-flash).
    Logs which model actually served the request.
    """
    p_model = primary_model or DEFAULT_PRIMARY_MODEL
    f_model = fallback_model or DEFAULT_FALLBACK_MODEL

    try:
        text, attempts = call_gemini_model_with_retry(
            model=p_model,
            prompt=prompt,
            api_key=api_key,
            max_retries=max_retries,
            session=session,
        )
        logger.info(f"SUCCESS: Request served by PRIMARY model: '{p_model}' (took {attempts} attempts)")
        return {
            "text": text,
            "model_used": p_model,
            "attempts_used": attempts,
            "fallback_used": False,
        }
    except GeminiNonRetryableError:
        # Do not fallback if the request itself is invalid (e.g. 400 Bad Request, 401 Auth)
        raise
    except Exception as primary_err:
        logger.warning(
            f"PRIMARY model '{p_model}' failed or capacity exhausted: {primary_err}. Initiating fallback to '{f_model}'..."
        )

        try:
            text, attempts = call_gemini_model_with_retry(
                model=f_model,
                prompt=prompt,
                api_key=api_key,
                max_retries=max_retries,
                session=session,
            )
            logger.info(f"SUCCESS: Request served by FALLBACK model: '{f_model}' (took {attempts} attempts)")
            return {
                "text": text,
                "model_used": f_model,
                "attempts_used": attempts,
                "fallback_used": True,
            }
        except Exception as fallback_err:
            logger.error(f"FALLBACK model '{f_model}' also failed: {fallback_err}")
            raise RuntimeError(
                f"Both primary ('{p_model}') and fallback ('{f_model}') models are currently capacity-exhausted on Google servers. Please retry in a few moments."
            ) from fallback_err
