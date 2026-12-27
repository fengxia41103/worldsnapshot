import { describe, expect, it, vi } from "vitest";

import {
  cachedRequest,
  clearRequestCache,
  withRetry,
} from "@Models/worldbank/requestCache";

const fast = { delayMs: 1 };

describe("withRetry", () => {
  it("retries network and 5xx errors, then succeeds", async () => {
    const http503 = Object.assign(new Error("HTTP 503"), { retryable: true });
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockRejectedValueOnce(http503)
      .mockResolvedValue("ok");
    await expect(withRetry(loader, fast)).resolves.toBe("ok");
    expect(loader).toHaveBeenCalledTimes(3);
  });

  it("does not retry World Bank error messages", async () => {
    const loader = vi.fn().mockRejectedValue(new Error("indicator archived"));
    await expect(withRetry(loader, fast)).rejects.toThrow("archived");
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("gives up after the retries", async () => {
    const loader = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(
      withRetry(loader, { retries: 1, delayMs: 1 }),
    ).rejects.toThrow();
    expect(loader).toHaveBeenCalledTimes(2);
  });
});

describe("cachedRequest", () => {
  it("shares one request per key and evicts failures", async () => {
    clearRequestCache();
    const loader = vi.fn().mockResolvedValue(1);
    await Promise.all([cachedRequest("k", loader), cachedRequest("k", loader)]);
    expect(loader).toHaveBeenCalledTimes(1);

    const failing = vi.fn().mockRejectedValue(new Error("bad id"));
    await expect(cachedRequest("bad", failing)).rejects.toThrow();
    await expect(cachedRequest("bad", failing)).rejects.toThrow();
    expect(failing).toHaveBeenCalledTimes(2);
  });
});
