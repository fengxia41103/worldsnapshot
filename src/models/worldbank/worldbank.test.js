import { describe, expect, it } from "vitest";

import { DEFAULT_COUNTRIES, MAX_COUNTRIES } from "@Models/catalog";
import {
  addRecentCountry,
  addRecentIndicator,
  clearRecent,
  MAX_RECENT,
  WorldBankReducer as reducer,
  selectRealCountryIds,
  setActiveCountries,
  setIndicators,
  toggleActiveCountry,
} from "@Models/worldbank";

const initial = reducer(undefined, { type: "@@init" });

describe("wb slice", () => {
  it("starts with the default countries", () => {
    expect(initial.activeCountries).toEqual(DEFAULT_COUNTRIES);
  });

  it("maps sourceNote to description and counts indicators", () => {
    const state = reducer(
      initial,
      setIndicators([{ id: "SP.POP.TOTL", name: "Pop", sourceNote: "note" }]),
    );
    expect(state.indicatorTotal).toBe(1);
    expect(state.indicators[0].description).toBe("note");
  });

  it("toggles a country on and off and ignores blanks", () => {
    let state = reducer(initial, toggleActiveCountry("FRA"));
    expect(state.activeCountries).toContain("FRA");
    state = reducer(state, toggleActiveCountry("FRA"));
    expect(state.activeCountries).not.toContain("FRA");
    expect(reducer(state, toggleActiveCountry("  "))).toEqual(state);
  });

  it("keeps at least one and at most MAX_COUNTRIES countries", () => {
    const one = reducer(initial, setActiveCountries(["USA"]));
    expect(reducer(one, toggleActiveCountry("USA")).activeCountries).toEqual([
      "USA",
    ]);
    expect(reducer(initial, setActiveCountries([])).activeCountries).toEqual(
      DEFAULT_COUNTRIES,
    );
    const many = Array.from({ length: 20 }, (_, i) => `C${i}`);
    expect(
      reducer(initial, setActiveCountries(many)).activeCountries,
    ).toHaveLength(MAX_COUNTRIES);
  });
});

describe("selectRealCountryIds", () => {
  it("excludes aggregates", () => {
    const wb = {
      ...initial,
      countries: [
        { id: "USA", region: { value: "North America" } },
        { id: "WLD", region: { value: "Aggregates" } },
      ],
    };
    expect([...selectRealCountryIds({ wb })]).toEqual(["USA"]);
  });
});

describe("recently viewed", () => {
  it("keeps the latest first, without duplicates, capped", () => {
    let s = reducer(undefined, { type: "init" });
    s = reducer(s, addRecentCountry("USA"));
    s = reducer(s, addRecentCountry("JPN"));
    s = reducer(s, addRecentCountry("USA"));
    expect(s.recentCountries).toEqual(["USA", "JPN"]);

    for (let i = 0; i < MAX_RECENT + 3; i += 1) {
      s = reducer(s, addRecentIndicator(`ID.${i}`));
    }
    expect(s.recentIndicators).toHaveLength(MAX_RECENT);
    expect(s.recentIndicators[0]).toBe(`ID.${MAX_RECENT + 2}`);
  });

  it("keeps the same array when the first item is revisited", () => {
    let s = reducer(undefined, addRecentCountry("USA"));
    const before = s.recentCountries;
    s = reducer(s, addRecentCountry("USA"));
    expect(s.recentCountries).toBe(before);
  });

  it("ignores blanks and clears both lists", () => {
    let s = reducer(undefined, addRecentCountry("  "));
    expect(s.recentCountries).toEqual([]);
    s = reducer(s, addRecentCountry("USA"));
    s = reducer(s, addRecentIndicator("SP.POP.TOTL"));
    s = reducer(s, clearRecent());
    expect(s.recentCountries).toEqual([]);
    expect(s.recentIndicators).toEqual([]);
  });
});
