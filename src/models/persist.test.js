import { describe, expect, it } from "vitest";

import { DEFAULT_COUNTRIES } from "@Models/catalog";
import {
  loadNavCollapsed,
  loadPreferences,
  parseCountryParam,
  saveNavCollapsed,
  savePreferences,
  STORAGE_KEY,
} from "@Models/persist";
import { createStore } from "@Models/store";
import { addSelectedIndicator, toggleActiveCountry } from "@Models/worldbank";

const memoryStorage = (initial = {}) => {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    },
  };
};

describe("preferences", () => {
  it("round-trips countries and pinned indicators", () => {
    const storage = memoryStorage();
    savePreferences(
      { activeCountries: ["JPN", "FRA"], selectedIndicators: ["SP.POP.TOTL"] },
      storage,
    );
    expect(loadPreferences(storage)).toEqual({
      activeCountries: ["JPN", "FRA"],
      selectedIndicators: ["SP.POP.TOTL"],
    });
  });

  it.each([
    ["not json", "{"],
    ["wrong types", JSON.stringify({ activeCountries: [1, 2] })],
    ["markup", JSON.stringify({ activeCountries: ["<img src=x>"] })],
    ["empty country list", JSON.stringify({ activeCountries: [] })],
  ])("ignores %s", (_label, raw) => {
    expect(loadPreferences(memoryStorage({ [STORAGE_KEY]: raw }))).toEqual({});
  });

  it("survives a storage that throws", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(loadPreferences(broken)).toEqual({});
    expect(() => savePreferences({}, broken)).not.toThrow();
  });

  it("restores into the store and saves changes", () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ activeCountries: ["IND", "BRA"] }),
    });
    const store = createStore(storage);
    expect(store.getState().wb.activeCountries).toEqual(["IND", "BRA"]);

    store.dispatch(toggleActiveCountry("JPN"));
    store.dispatch(addSelectedIndicator("SP.DYN.CBRT.IN"));
    const saved = JSON.parse(storage.data[STORAGE_KEY]);
    expect(saved.activeCountries).toEqual(["IND", "BRA", "JPN"]);
    expect(saved.selectedIndicators).toContain("SP.DYN.CBRT.IN");
  });

  it("round-trips recently viewed pages and drops bad entries", () => {
    const storage = memoryStorage();
    savePreferences(
      {
        activeCountries: ["USA"],
        selectedIndicators: [],
        recentCountries: ["JPN"],
        recentIndicators: ["SP.POP.TOTL"],
      },
      storage,
    );
    expect(loadPreferences(storage)).toMatchObject({
      recentCountries: ["JPN"],
      recentIndicators: ["SP.POP.TOTL"],
    });
    const bad = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ recentCountries: ["<b>"] }),
    });
    expect(loadPreferences(bad)).toEqual({});
  });

  it("uses the defaults without saved preferences", () => {
    expect(createStore(memoryStorage()).getState().wb.activeCountries).toEqual(
      DEFAULT_COUNTRIES,
    );
  });
});

describe("parseCountryParam", () => {
  it("normalizes, dedupes and drops invalid codes", () => {
    expect(parseCountryParam("usa, can,USA,<x>,toolong")).toEqual([
      "USA",
      "CAN",
    ]);
    expect(parseCountryParam("")).toBeNull();
    expect(parseCountryParam(",,,")).toBeNull();
  });
});

describe("navigation state", () => {
  it("remembers a collapsed navigation", () => {
    const storage = memoryStorage();
    expect(loadNavCollapsed(storage)).toBe(false);
    saveNavCollapsed(true, storage);
    expect(loadNavCollapsed(storage)).toBe(true);
    saveNavCollapsed(false, storage);
    expect(loadNavCollapsed(storage)).toBe(false);
  });

  it("treats unknown values and broken storage as expanded", () => {
    expect(loadNavCollapsed(memoryStorage({ "worldsnapshot:nav": "x" }))).toBe(
      false,
    );
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(loadNavCollapsed(broken)).toBe(false);
    expect(() => saveNavCollapsed(true, broken)).not.toThrow();
  });
});
