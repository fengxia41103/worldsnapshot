import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import useDebouncedValue from "@/utils/useDebouncedValue";
import usePaged from "@/utils/usePaged";

describe("useDebouncedValue", () => {
  afterEach(() => vi.useRealTimers());

  it("updates only after the value settles", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ v }) => useDebouncedValue(v, 200),
      { initialProps: { v: "a" } },
    );
    rerender({ v: "ab" });
    act(() => vi.advanceTimersByTime(100));
    rerender({ v: "abc" });
    act(() => vi.advanceTimersByTime(150));
    expect(result.current).toBe("a");
    act(() => vi.advanceTimersByTime(50));
    expect(result.current).toBe("abc");
  });
});

describe("usePaged", () => {
  it("grows by a page and resets when the filters change", () => {
    const { result, rerender } = renderHook(({ k }) => usePaged(k, 10), {
      initialProps: { k: "x" },
    });
    expect(result.current.shown).toBe(10);
    act(() => result.current.showMore());
    act(() => result.current.showMore());
    expect(result.current.shown).toBe(30);
    rerender({ k: "y" });
    expect(result.current.shown).toBe(10);
  });
});
