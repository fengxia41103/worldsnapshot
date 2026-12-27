import { useEffect, useState } from "react";

// Promise cache shared by every chart and map for the session. Re-renders and tab switches reuse
// a result; failed requests are evicted so a later mount retries.
const cache = new Map();

export const clearRequestCache = () => cache.clear();

// fetch() rejects with a TypeError on network failure (offline, throttled, CORS on an error page).
const isRetryable = (error) =>
  error instanceof TypeError || error.retryable === true;

/**
 * Runs `loader`, retrying temporary failures `retries` times with a growing delay. Pages fire
 * many requests at once (a country profile sends ~28) and the World Bank API sometimes drops one.
 */
export const withRetry = async (
  loader,
  { retries = 2, delayMs = 600 } = {},
) => {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await loader();
    } catch (error) {
      if (attempt >= retries || !isRetryable(error)) throw error;
      await new Promise((resolve) => {
        setTimeout(resolve, delayMs * (attempt + 1));
      });
    }
  }
};

export const cachedRequest = (key, loader) => {
  if (!cache.has(key)) {
    cache.set(
      key,
      withRetry(loader).catch((error) => {
        cache.delete(key);
        throw error;
      }),
    );
  }
  return cache.get(key);
};

/**
 * Runs `loader` once per `key` while `enabled`.
 * Returns { status: "idle" | "loading" | "success" | "error", data, error }.
 */
export const useCachedRequest = (key, loader, enabled = true) => {
  const [state, setState] = useState({ key: null, status: "idle" });

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    cachedRequest(key, loader).then(
      (data) => !cancelled && setState({ key, status: "success", data }),
      (error) => !cancelled && setState({ key, status: "error", error }),
    );
    return () => {
      cancelled = true;
    };
    // `key` identifies the request; `loader` is recreated every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  if (!enabled) return { status: "idle" };
  // A result for an older key is stale: report loading until the new one lands.
  if (state.key !== key) return { status: "loading" };
  return state;
};
