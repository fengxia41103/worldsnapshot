import { describe, expect, it } from "vitest";

import {
  relatedIndicators,
  searchCountries,
  searchIndicators,
} from "@Models/worldbank/search";

const WDI = { id: "2", value: "World Development Indicators" };
const ARCHIVE = { id: "57", value: "WDI Database Archives" };

const indicators = [
  {
    id: "SP.DYN.CBRT",
    name: "Crude Birth Rate (per thousand population)",
    source: ARCHIVE,
  },
  {
    id: "SH.DYN.STLB",
    name: "Stillbirth rate (per 1,000 total births)",
    source: WDI,
  },
  {
    id: "SP.DYN.CBRT.IN",
    name: "Birth rate, crude (per 1,000 people)",
    source: WDI,
  },
  {
    id: "SP.DYN.TFRT.IN",
    name: "Fertility rate, total (births per woman)",
    description:
      "Total fertility rate is the number of births at current birth rate levels.",
    source: WDI,
  },
  { id: "SP.POP.TOTL", name: "Population, total", source: WDI },
];

describe("searchIndicators", () => {
  it("finds birth rate and ranks the WDI phrase match first", () => {
    const ids = searchIndicators(indicators, "birth rate").map((i) => i.id);
    expect(ids[0]).toBe("SP.DYN.CBRT.IN");
    expect(ids).toContain("SP.DYN.CBRT");
    // description-only match comes last
    expect(ids.at(-1)).toBe("SP.DYN.TFRT.IN");
    expect(ids).not.toContain("SP.POP.TOTL");
  });

  it("needs every word, in any order and case", () => {
    expect(searchIndicators(indicators, "RATE crude").map((i) => i.id)).toEqual(
      ["SP.DYN.CBRT.IN", "SP.DYN.CBRT"],
    );
    expect(searchIndicators(indicators, "birth population")).toHaveLength(1);
  });

  it("returns nothing for a blank query and honors limit", () => {
    expect(searchIndicators(indicators, "  ")).toEqual([]);
    expect(searchIndicators(indicators, "rate", { limit: 2 })).toHaveLength(2);
  });
});

describe("searchCountries", () => {
  const countries = [
    { id: "JPN", iso2Code: "JP", name: "Japan" },
    { id: "USA", iso2Code: "US", name: "United States" },
  ];
  it("matches name, ISO3 and ISO2", () => {
    expect(searchCountries(countries, "jap")).toHaveLength(1);
    expect(searchCountries(countries, "usa")[0].id).toBe("USA");
    expect(searchCountries(countries, "jp")[0].id).toBe("JPN");
  });
});

describe("relatedIndicators", () => {
  const HEALTH = { id: "8", value: "Health" };
  const ECON = { id: "3", value: "Economy & Growth" };
  const all = [
    { id: "SP.DYN.CBRT.IN", name: "Birth rate", topics: [HEALTH], source: WDI },
    { id: "SP.DYN.CDRT.IN", name: "Death rate", topics: [HEALTH], source: WDI },
    {
      id: "SH.X.ARCH",
      name: "Old health stat",
      topics: [HEALTH],
      source: ARCHIVE,
    },
    { id: "SP.DYN.LE00.IN", name: "Life expectancy", topics: [], source: WDI },
    { id: "NY.GDP.MKTP.CD", name: "GDP", topics: [ECON], source: WDI },
  ];

  it("ranks shared topic and WDI first, then id prefix, and skips unrelated", () => {
    const ids = relatedIndicators(all, all[0]).map((i) => i.id);
    expect(ids).toEqual(["SP.DYN.CDRT.IN", "SH.X.ARCH", "SP.DYN.LE00.IN"]);
    expect(ids).not.toContain("SP.DYN.CBRT.IN");
    expect(relatedIndicators(all, all[0], 1)).toHaveLength(1);
  });
});
