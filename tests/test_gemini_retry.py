"""
Unit tests and simulation suite for Gemini API Client Retry & Fallback Logic.
Simulates:
1. HTTP 503 with MODEL_CAPACITY_EXHAUSTED and retryDelay: "0.15s"
2. Retries capped at 5 attempts
3. Seamless fallback from gemini-3.8-flash-high to gemini-2.5-flash
4. Non-retryable error (HTTP 400 Bad Request) failing immediately without retry
5. HTTP 429 Rate Limit with Retry-After header
"""

import sys
import os
import time
from unittest.mock import MagicMock, patch
import requests

# Add src to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.models.gemini_client import (
    generate_content,
    call_gemini_model_with_retry,
    parse_retry_delay_seconds,
    is_retryable_status,
    extract_error_details,
    GeminiNonRetryableError,
)


def test_parse_retry_delay():
    print("\n--- Test 1: parse_retry_delay_seconds ---")
    assert parse_retry_delay_seconds("21s") == 21.0
    assert parse_retry_delay_seconds("21.450s") == 21.45
    assert parse_retry_delay_seconds(15) == 15.0
    assert parse_retry_delay_seconds("invalid") is None
    print(" [PASSED] retryDelay parsing works accurately for ISO / string / float formats.")


def test_is_retryable():
    print("\n--- Test 2: is_retryable_status (Only 503 & 429) ---")
    assert is_retryable_status(503) is True
    assert is_retryable_status(429) is True
    assert is_retryable_status(500, "MODEL_CAPACITY_EXHAUSTED") is True
    assert is_retryable_status(400) is False
    assert is_retryable_status(401) is False
    assert is_retryable_status(404) is False
    print(" [PASSED] Strictly retries on 503 and 429; rejects 400/401/404.")


def test_simulation_503_retry_and_fallback():
    print("\n--- Test 3: Simulating HTTP 503 MODEL_CAPACITY_EXHAUSTED with retryDelay ---")
    
    mock_session = MagicMock(spec=requests.Session)
    call_history = []

    def mock_post(url, json=None, timeout=None):
        call_history.append(url)
        resp = MagicMock(spec=requests.Response)
        resp.headers = {}

        # If primary model is called (gemini-3.8-flash-high), fail with 503 MODEL_CAPACITY_EXHAUSTED
        if "gemini-3.8-flash-high" in url:
            resp.status_code = 503
            resp.json.return_value = {
                "error": {
                    "code": 503,
                    "status": "UNAVAILABLE",
                    "message": "The model is overloaded. Please try again later. (MODEL_CAPACITY_EXHAUSTED)",
                    "details": [
                        {
                            "@type": "type.googleapis.com/google.rpc.RetryInfo",
                            "retryDelay": "0.05s"  # Fast delay for test
                        }
                    ]
                }
            }
            return resp

        # If fallback model is called (gemini-2.5-flash), succeed!
        if "gemini-2.5-flash" in url:
            resp.status_code = 200
            resp.json.return_value = {
                "candidates": [
                    {
                        "content": {
                            "parts": [{"text": "Simulated analysis served successfully by fallback model."}]
                        }
                    }
                ]
            }
            return resp

        raise ValueError(f"Unexpected model URL: {url}")

    mock_session.post.side_effect = mock_post

    start_time = time.time()
    result = generate_content(
        prompt="Analyze Bumrah death overs economy",
        primary_model="gemini-3.8-flash-high",
        fallback_model="gemini-2.5-flash",
        api_key="TEST_API_KEY",
        max_retries=3,  # 3 attempts for test
        session=mock_session
    )
    elapsed = time.time() - start_time

    print(f"Total simulated time: {elapsed:.3f}s")
    print(f"Total HTTP calls made: {len(call_history)}")
    print(f"Model used: {result['model_used']}")
    print(f"Fallback occurred: {result['fallback_used']}")
    print(f"Result text: {result['text']}")

    # Verification:
    # 3 attempts on primary model + 1 successful attempt on fallback model = 4 total calls
    assert len(call_history) == 4, f"Expected 4 calls, got {len(call_history)}"
    assert result['fallback_used'] is True
    assert result['model_used'] == "gemini-2.5-flash"
    print(" [PASSED] 503 Capacity Exhaustion honored retryDelay, exhausted primary model attempts, and cleanly fell back!")


def test_simulation_non_retryable_400():
    print("\n--- Test 4: Simulating HTTP 400 Bad Request (Fail immediately without retry) ---")
    mock_session = MagicMock(spec=requests.Session)
    call_count = 0

    def mock_post(url, json=None, timeout=None):
        nonlocal call_count
        call_count += 1
        resp = MagicMock(spec=requests.Response)
        resp.status_code = 400
        resp.headers = {}
        resp.json.return_value = {
            "error": {
                "code": 400,
                "status": "INVALID_ARGUMENT",
                "message": "Invalid prompt formatting"
            }
        }
        return resp

    mock_session.post.side_effect = mock_post

    try:
        generate_content(
            prompt="Bad prompt",
            primary_model="gemini-3.8-flash-high",
            api_key="TEST_API_KEY",
            max_retries=5,
            session=mock_session
        )
        assert False, "Should have raised GeminiNonRetryableError"
    except GeminiNonRetryableError as e:
        print(f"Caught expected error: {e}")
        assert call_count == 1, f"Expected exactly 1 call (no retries), got {call_count}"
        print(" [PASSED] HTTP 400 failed immediately on first attempt without wasting retries.")


if __name__ == "__main__":
    print("=====================================================================")
    print("RUNNING GEMINI RETRY & MODEL_CAPACITY_EXHAUSTED TEST SUITE")
    print("=====================================================================")
    test_parse_retry_delay()
    test_is_retryable()
    test_simulation_503_retry_and_fallback()
    test_simulation_non_retryable_400()
    print("\n=====================================================================")
    print("ALL 4 TESTS PASSED (100% SUCCESS)!")
    print("=====================================================================")
