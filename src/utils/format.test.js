import { describe, expect, it } from "vitest";

import { formatValue } from "@/utils/format";

describe("formatValue", () => {
  it.each([
    [29184890000000, "29.2T"],
    [1438000000, "1.4B"],
    [38500000, "38.5M"],
    [12345.6, "12,346"],
    [123.4, "123"],
    [3.214, "3.2"],
    [-2.75, "-2.8"],
    [0.0421, "0.042"],
    [0, "0"],
    [null, "n/a"],
  ])("%s -> %s", (input, expected) => {
    expect(formatValue(input)).toBe(expected);
  });
});
