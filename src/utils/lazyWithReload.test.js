import { describe, expect, it, vi } from "vitest";

import { loadWithReload, RELOAD_KEY } from "@/utils/lazyWithReload";

const memoryStorage = () => {
  const data = {};
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    },
    removeItem: (k) => {
      delete data[k];
    },
  };
};

describe("loadWithReload", () => {
  it("returns the module and clears the reload marker", async () => {
    const storage = memoryStorage();
    storage.setItem(RELOAD_KEY, "1");
    const mod = { default: "Page" };
    await expect(
      loadWithReload(() => Promise.resolve(mod), { storage }),
    ).resolves.toBe(mod);
    expect(storage.getItem(RELOAD_KEY)).toBeNull();
  });

  it("reloads once on the first failure", () => {
    const storage = memoryStorage();
    const reload = vi.fn();
    loadWithReload(() => Promise.reject(new TypeError("Failed to fetch")), {
      storage,
      reload,
    });
    return vi.waitFor(() => {
      expect(reload).toHaveBeenCalledTimes(1);
      expect(storage.getItem(RELOAD_KEY)).toBe("1");
    });
  });

  it("throws on a second failure instead of reloading again", async () => {
    const storage = memoryStorage();
    storage.setItem(RELOAD_KEY, "1");
    const reload = vi.fn();
    await expect(
      loadWithReload(() => Promise.reject(new TypeError("Failed to fetch")), {
        storage,
        reload,
      }),
    ).rejects.toThrow("Failed to fetch");
    expect(reload).not.toHaveBeenCalled();
  });
});
