import { describe, expect, it } from "vitest";

import {
  COUNTRY_PALETTE,
  countryColors,
  curatedLabel,
  DEFAULT_COUNTRIES,
  findTheme,
  MAX_COUNTRIES,
  POPULAR_INDICATORS,
  SNAPSHOT,
  THEMES,
} from "@Models/catalog";

describe("catalog", () => {
  it("has 5-10 default countries within the maximum", () => {
    expect(DEFAULT_COUNTRIES.length).toBeGreaterThanOrEqual(5);
    expect(DEFAULT_COUNTRIES.length).toBeLessThanOrEqual(10);
    expect(MAX_COUNTRIES).toBeLessThanOrEqual(COUNTRY_PALETTE.length);
    expect(DEFAULT_COUNTRIES).toEqual(
      expect.arrayContaining(["USA", "CAN", "CHN", "JPN"]),
    );
  });

  it("has unique theme ids and no duplicate indicator inside a theme", () => {
    const tabs = [SNAPSHOT, ...THEMES];
    expect(new Set(tabs.map((t) => t.id)).size).toBe(tabs.length);
    tabs.forEach((t) => {
      const ids = t.indicators.map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
      t.indicators.forEach((i) => expect(i.label).toBeTruthy());
    });
  });

  it("only lists popular indicators that are curated", () => {
    POPULAR_INDICATORS.forEach((id) => expect(curatedLabel(id)).toBeTruthy());
  });

  it("falls back to the snapshot for unknown themes", () => {
    expect(findTheme("nope")).toBe(SNAPSHOT);
    expect(findTheme("health").title).toBe("Health");
  });

  it("assigns colors by position", () => {
    expect(countryColors(["USA", "CAN"])).toEqual({
      USA: COUNTRY_PALETTE[0],
      CAN: COUNTRY_PALETTE[1],
    });
  });
});
