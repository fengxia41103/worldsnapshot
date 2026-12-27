import { describe, expect, it } from "vitest";

import { peerGroups } from "@Models/analysis/peers";
import {
  analyzeScatter,
  describeR,
  scatterPoints,
} from "@Models/analysis/scatter";
import { similarCountries } from "@Models/analysis/similar";
import { axisScale, linearFit, pearson, zScores } from "@Models/analysis/stats";

describe("stats", () => {
  it("picks a log scale only for wide positive ranges", () => {
    expect(axisScale([1, 50])).toBe("linear");
    expect(axisScale([1, 500])).toBe("logarithmic");
    expect(axisScale([-1, 500])).toBe("linear");
    expect(axisScale([])).toBe("linear");
  });

  it("computes correlation and a least-squares line", () => {
    expect(pearson([1, 2, 3, 4], [2, 4, 6, 8])).toBeCloseTo(1);
    expect(pearson([1, 2, 3, 4], [8, 6, 4, 2])).toBeCloseTo(-1);
    expect(pearson([1, 2], [1, 2])).toBeNull();
    expect(pearson([1, 2, 3], [5, 5, 5])).toBeNull();
    expect(linearFit([0, 1, 2], [1, 3, 5])).toEqual({ slope: 2, intercept: 1 });
    expect(linearFit([1, 1], [1, 2])).toBeNull();
  });

  it("z-scores a map", () => {
    const z = zScores(
      new Map([
        ["a", 1],
        ["b", 3],
      ]),
    );
    expect(z.get("a")).toBeCloseTo(-1);
    expect(z.get("b")).toBeCloseTo(1);
    expect(
      zScores(
        new Map([
          ["a", 1],
          ["b", 1],
        ]),
      ),
    ).toBeNull();
  });
});

const country = (id, region = "LCN") => ({
  id,
  name: `Country ${id}`,
  region: { id: region, value: "Latin America & Caribbean " },
});

describe("scatter", () => {
  it("joins real countries that have both values", () => {
    const countries = new Map([
      ["AAA", country("AAA")],
      ["BBB", country("BBB")],
    ]);
    const points = scatterPoints(
      [
        { code: "AAA", value: 1, year: "2023" },
        { code: "BBB", value: 2, year: "2023" },
        { code: "WLD", value: 3, year: "2023" },
      ],
      [{ code: "AAA", value: 10, year: "2022" }],
      countries,
    );
    expect(points).toEqual([
      {
        code: "AAA",
        name: "Country AAA",
        region: "LCN",
        regionName: "Latin America & Caribbean",
        x: 1,
        y: 10,
        xYear: "2023",
        yYear: "2022",
      },
    ]);
  });

  it("fits a line and finds the points above and below it", () => {
    const points = Array.from({ length: 12 }, (_, i) => ({
      code: `C${i}`,
      x: i + 1,
      y: 2 * (i + 1),
    }));
    points[3].y += 10; // well above the line
    points[8].y -= 10; // well below
    const a = analyzeScatter(points, { limit: 1 });
    expect(a.n).toBe(12);
    expect(a.r).toBeGreaterThan(0.8);
    expect(a.above.map((p) => p.code)).toEqual(["C3"]);
    expect(a.below.map((p) => p.code)).toEqual(["C8"]);
    expect(a.above[0].expected).toBeLessThan(a.above[0].y);
    expect(a.line).toHaveLength(2);
  });

  it("skips the line with too few points", () => {
    const a = analyzeScatter([{ code: "A", x: 1, y: 1 }]);
    expect(a.r).toBeNull();
    expect(a.line).toBeNull();
    expect(a.above).toEqual([]);
  });

  it("describes correlation strength in words", () => {
    expect(describeR(0.8)).toBe("strong positive relationship");
    expect(describeR(-0.5)).toBe("moderate negative relationship");
    expect(describeR(0.1)).toBe("no clear relationship");
  });
});

describe("peerGroups", () => {
  it("returns region, income group by 2-letter code, and World", () => {
    expect(
      peerGroups({
        region: { id: "LCN", value: "Latin America & Caribbean " },
        incomeLevel: {
          id: "UMC",
          iso2code: "XT",
          value: "Upper middle income",
        },
      }),
    ).toEqual([
      { code: "LCN", label: "Latin America & Caribbean", kind: "region" },
      { code: "XT", label: "Upper middle income", kind: "income" },
      { code: "WLD", label: "World", kind: "world" },
    ]);
  });

  it("skips unclassified income and aggregates", () => {
    expect(
      peerGroups({
        region: { id: "LCN", value: "Latin America & Caribbean" },
        incomeLevel: { id: "INX", iso2code: "XY", value: "Not classified" },
      }).map((p) => p.kind),
    ).toEqual(["region", "world"]);
    expect(peerGroups({ region: { value: "Aggregates" } })).toEqual([]);
  });
});

describe("similarCountries", () => {
  const rows = (pairs) => pairs.map(([code, value]) => ({ code, value }));
  const eligible = new Set(["A", "B", "C", "D"]);
  const datasets = [
    rows([
      ["A", 1],
      ["B", 1.1],
      ["C", 5],
      ["D", 9],
    ]),
    rows([
      ["A", 10],
      ["B", 11],
      ["C", 50],
      ["D", 90],
    ]),
    rows([
      ["A", 3],
      ["B", 3],
      ["C", 1],
      ["D", 7],
      ["WLD", 3],
    ]),
  ];

  it("ranks the closest countries first", () => {
    const out = similarCountries("A", datasets, eligible, { limit: 2 });
    expect(out.map((r) => r.code)).toEqual(["B", "C"]);
    expect(out[0].shared).toBe(3);
  });

  it("requires enough shared indicators", () => {
    const sparse = [
      ...datasets,
      rows([
        ["A", 1],
        ["C", 2],
        ["D", 3],
      ]),
      rows([
        ["A", 1],
        ["C", 2],
        ["D", 3],
      ]),
    ];
    // B shares 3 of A's 5 indicators: 60% passes, a 70% bar does not.
    expect(
      similarCountries("A", sparse, eligible).map((r) => r.code),
    ).toContain("B");
    expect(
      similarCountries("A", sparse, eligible, { minShare: 0.7 }).map(
        (r) => r.code,
      ),
    ).not.toContain("B");
  });

  it("returns nothing when the country has too little data", () => {
    expect(similarCountries("Z", datasets, eligible)).toEqual([]);
  });
});
