/**
 * Production Gemini API Client with Exponential Backoff, Jitter, 
 * Server retryDelay honoring, and Automatic Model Fallback.
 */

export interface GeminiConfig {
  apiKey?: string;
  primaryModel: string;
  fallbackModel: string;
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
}

export interface GeminiResponse {
  text: string;
  modelUsed: string;
  attemptsUsed: number;
  fallbackOccurred: boolean;
}

export interface GeminiErrorDetails {
  status?: number;
  statusText?: string;
  reason?: string;
  retryDelaySeconds?: number;
  message: string;
  model: string;
  attempts: number;
}

// Config resolution: Environment Variables > Hardcoded Defaults
export const getGeminiConfig = (): GeminiConfig => {
  const env = (import.meta as any).env || {};
  return {
    apiKey: env.VITE_GEMINI_API_KEY || '',
    primaryModel: env.VITE_GEMINI_MODEL || 'gemini-3.8-flash-high',
    fallbackModel: env.VITE_GEMINI_FALLBACK_MODEL || 'gemini-2.5-flash',
    maxAttempts: Number(env.VITE_GEMINI_MAX_RETRIES) || 5,
    baseDelayMs: Number(env.VITE_GEMINI_BASE_DELAY_MS) || 1000,
    maxDelayMs: Number(env.VITE_GEMINI_MAX_DELAY_MS) || 32000,
  };
};

/**
 * Parses Google's retryDelay string or number (e.g. "21.450s", "21s", or 21) into milliseconds
 */
export function parseRetryDelayMs(retryDelay: unknown): number | null {
  if (typeof retryDelay === 'number' && !isNaN(retryDelay)) {
    return Math.max(0, retryDelay * 1000);
  }
  if (typeof retryDelay === 'string') {
    const cleaned = retryDelay.trim();
    if (cleaned.endsWith('s')) {
      const sec = parseFloat(cleaned.slice(0, -1));
      if (!isNaN(sec)) return Math.max(0, sec * 1000);
    }
    const directNum = parseFloat(cleaned);
    if (!isNaN(directNum)) return Math.max(0, directNum * 1000);
  }
  return null;
}

/**
 * Extracts error code, reason, and server-requested retryDelay from Google error payload or headers
 */
export function extractErrorDetails(err: any, responseHeaders?: Headers): {
  status: number;
  reason: string;
  retryDelayMs: number | null;
  rawMessage: string;
} {
  let status = err.status || err.statusCode || 500;
  let reason = '';
  let retryDelayMs: number | null = null;
  let rawMessage = err.message || 'Unknown Gemini API error';

  // Check headers for Retry-After
  if (responseHeaders && responseHeaders.has('retry-after')) {
    const val = responseHeaders.get('retry-after');
    const sec = val ? parseFloat(val) : NaN;
    if (!isNaN(sec)) retryDelayMs = sec * 1000;
  }

  // Parse Google JSON error response details if available
  const errorObj = err.error || err;
  if (errorObj?.details && Array.isArray(errorObj.details)) {
    for (const d of errorObj.details) {
      if (d['@type']?.includes('RetryInfo') && d.retryDelay) {
        retryDelayMs = parseRetryDelayMs(d.retryDelay);
      }
      if (d.reason) {
        reason = d.reason;
      }
    }
  }

  if (errorObj?.status) {
    if (errorObj.status === 'UNAVAILABLE') status = 503;
    if (errorObj.status === 'RESOURCE_EXHAUSTED') status = 429;
  }

  if (rawMessage.includes('MODEL_CAPACITY_EXHAUSTED')) {
    reason = 'MODEL_CAPACITY_EXHAUSTED';
    status = status === 500 ? 503 : status;
  }

  return { status, reason, retryDelayMs, rawMessage };
}

/**
 * Determines whether the error should be retried (strictly 503 and 429)
 */
export function isRetryableStatus(status: number, reason?: string): boolean {
  if (status === 503 || status === 429) return true;
  if (reason === 'MODEL_CAPACITY_EXHAUSTED' || reason === 'RATE_LIMIT_EXCEEDED') return true;
  return false;
}

/**
 * Sleep helper
 */
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Calls Gemini with full retry logic for a specific model
 */
async function callModelWithRetry(
  model: string,
  prompt: string,
  systemInstruction: string,
  config: GeminiConfig,
  customFetch?: typeof fetch
): Promise<{ text: string; attempts: number }> {
  const fetchFn = customFetch || window.fetch.bind(window);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`;

  let lastError: any = null;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      console.log(`[GeminiClient] Attempt ${attempt}/${config.maxAttempts} for model '${model}'...`);

      const res = await fetchFn(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 1024,
          }
        })
      });

      if (!res.ok) {
        let errJson: any = {};
        try {
          errJson = await res.json();
        } catch {
          errJson = { message: await res.text() };
        }

        const details = extractErrorDetails(errJson, res.headers);
        details.status = res.status; // enforce actual HTTP status

        const error = new Error(
          details.rawMessage || `Gemini API returned HTTP ${res.status}: ${res.statusText}`
        );
        (error as any).status = res.status;
        (error as any).details = details;
        throw error;
      }

      const json = await res.json();
      const generatedText = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { text: generatedText, attempts: attempt };

    } catch (err: any) {
      lastError = err;
      const details = err.details || extractErrorDetails(err);
      const isRetryable = isRetryableStatus(details.status, details.reason);

      console.warn(
        `[GeminiClient] Attempt ${attempt} failed for model '${model}'. Status: ${details.status}, Reason: ${details.reason || 'None'}, Retryable: ${isRetryable}`
      );

      // If not retryable (e.g. 400 Bad Request, 401 Invalid Key) or reached max attempts, stop retrying
      if (!isRetryable || attempt >= config.maxAttempts) {
        break;
      }

      // Calculate delay: honor server retryDelay if provided, else exponential backoff
      const exponentialDelay = Math.min(
        config.maxDelayMs,
        config.baseDelayMs * Math.pow(2, attempt - 1)
      );

      // Add full jitter (0 to 1000ms) to prevent thundering herd
      const jitterMs = Math.floor(Math.random() * 1000);

      let waitTimeMs = exponentialDelay + jitterMs;

      if (details.retryDelayMs !== null && details.retryDelayMs > 0) {
        console.log(`[GeminiClient] Honoring server retryDelay: ${(details.retryDelayMs / 1000).toFixed(2)}s`);
        waitTimeMs = Math.max(waitTimeMs, details.retryDelayMs + jitterMs);
      }

      console.log(`[GeminiClient] Backing off for ${(waitTimeMs / 1000).toFixed(2)}s before attempt ${attempt + 1}...`);
      await sleep(waitTimeMs);
    }
  }

  throw lastError;
}

/**
 * Main Public Interface: Executes Gemini generation with automatic model fallback
 */
export async function generateScoutAnalysis(
  prompt: string,
  systemInstruction: string = '',
  customConfig?: Partial<GeminiConfig>,
  customFetch?: typeof fetch
): Promise<GeminiResponse> {
  const config: GeminiConfig = {
    ...getGeminiConfig(),
    ...customConfig,
  };

  if (!config.apiKey) {
    throw new Error(
      "Gemini API Key missing. Please set VITE_GEMINI_API_KEY in your .env or environment configuration."
    );
  }

  // 1. Attempt Primary Model (e.g. gemini-3.8-flash-high)
  try {
    const result = await callModelWithRetry(
      config.primaryModel,
      prompt,
      systemInstruction,
      config,
      customFetch
    );

    console.info(`[GeminiClient] Request successfully served by PRIMARY model: '${config.primaryModel}'`);
    return {
      text: result.text,
      modelUsed: config.primaryModel,
      attemptsUsed: result.attempts,
      fallbackOccurred: false,
    };
  } catch (primaryError: any) {
    const details = primaryError.details || extractErrorDetails(primaryError);

    // If primary failed due to capacity exhaustion or 503/429, execute fallback
    if (isRetryableStatus(details.status, details.reason)) {
      console.warn(
        `[GeminiClient] Primary model '${config.primaryModel}' capacity exhausted (${details.reason || details.status}). Activating fallback model '${config.fallbackModel}'...`
      );

      try {
        const fallbackResult = await callModelWithRetry(
          config.fallbackModel,
          prompt,
          systemInstruction,
          config,
          customFetch
        );

        console.info(
          `[GeminiClient] Request successfully served by FALLBACK model: '${config.fallbackModel}'`
        );

        return {
          text: fallbackResult.text,
          modelUsed: config.fallbackModel,
          attemptsUsed: fallbackResult.attempts,
          fallbackOccurred: true,
        };
      } catch (fallbackError: any) {
        console.error(`[GeminiClient] Fallback model '${config.fallbackModel}' also failed.`);
        throw formatUserFacingError(fallbackError, config.fallbackModel, true);
      }
    }

    // Non-capacity error (e.g., 400 or 401)
    throw formatUserFacingError(primaryError, config.primaryModel, false);
  }
}

/**
 * Formats user-facing error messages clearly
 */
export function formatUserFacingError(
  err: any,
  model: string,
  fallbackAttempted: boolean
): Error {
  const details = err.details || extractErrorDetails(err);

  if (details.status === 503 || details.reason === 'MODEL_CAPACITY_EXHAUSTED') {
    const msg = fallbackAttempted
      ? `Global AI demand is currently peaking. Both primary model (${model}) and backup fallback models are currently capacity-exhausted on Google's servers. Please retry in 30 seconds.`
      : `Model ${model} is temporarily experiencing high server demand (MODEL_CAPACITY_EXHAUSTED). Please try again shortly.`;
    return new Error(msg);
  }

  if (details.status === 429) {
    return new Error(
      `Rate limit reached (HTTP 429). The system attempted 5 backoff retries with server-directed delays, but capacity remains saturated. Please wait a moment.`
    );
  }

  if (details.status === 400) {
    return new Error(`Invalid request parameters: ${details.rawMessage}`);
  }

  if (details.status === 403 || details.status === 401) {
    return new Error(`Gemini Authentication Failed: Invalid API key or insufficient permissions.`);
  }

  return new Error(`Gemini API Error (${details.status || 'unknown'}): ${details.rawMessage}`);
}
