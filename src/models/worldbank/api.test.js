import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchAllPages,
  fetchLatestAll,
  fetchWorldBank,
  latestValues,
  rankOf,
  toSeries,
} from "@Models/worldbank/api";

const row = (code, name, date, value) => ({
  countryiso3code: code,
  country: { id: code.slice(0, 2), value: name },
  indicator: { id: "X", value: "Indicator X" },
  date,
  value,
  unit: "",
});

const ok = (body) =>
  Promise.resolve({ ok: true, json: () => Promise.resolve(body) });

afterEach(() => vi.unstubAllGlobals());

describe("toSeries", () => {
  const rows = [
    row("USA", "United States", "2022", 3),
    row("USA", "United States", "2021", null),
    row("USA", "United States", "2020", 1),
    row("USA", "United States", "2019", null),
    row("CAN", "Canada", "2022", 2),
    row("CAN", "Canada", "2021", 5),
    row("CAN", "Canada", "2019", null),
  ];

  it("sorts years, trims empty edge years and keeps nulls as gaps", () => {
    const data = toSeries(rows, ["CAN", "USA"]);
    expect(data.years).toEqual(["2020", "2021", "2022"]);
    expect(data.series.map((s) => s.code)).toEqual(["CAN", "USA"]);
    expect(data.series[1].values).toEqual([1, null, 3]);
    expect(data.series[0].values).toEqual([null, 5, 2]);
    expect(data.indicatorName).toBe("Indicator X");
  });

  it("skips requested countries the API did not return", () => {
    expect(toSeries(rows, ["USA", "XXX"]).series).toHaveLength(1);
  });

  it("ranks the latest non-null value per country", () => {
    const latest = latestValues(toSeries(rows, ["USA", "CAN"]));
    expect(latest).toEqual([
      { code: "USA", name: "United States", year: "2022", value: 3 },
      { code: "CAN", name: "Canada", year: "2022", value: 2 },
    ]);
  });
});

describe("fetch helpers", () => {
  it("throws the World Bank error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        ok([
          {
            message: [
              { id: "120", value: "The provided parameter value is not valid" },
            ],
          },
        ]),
      ),
    );
    await expect(fetchWorldBank("u")).rejects.toThrow(
      "parameter value is not valid",
    );
  });

  it("throws on an HTTP error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false, status: 502 })),
    );
    await expect(fetchWorldBank("u")).rejects.toThrow("HTTP 502");
  });

  it("follows every page", async () => {
    const fetchMock = vi.fn((url) => {
      const page = Number(new URL(url).searchParams.get("page"));
      return ok([{ page, pages: 3 }, [{ id: `p${page}` }]]);
    });
    vi.stubGlobal("fetch", fetchMock);
    const rows = await fetchAllPages("indicator", 2);
    expect(rows.map((r) => r.id)).toEqual(["p1", "p2", "p3"]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0][0]).toContain("per_page=2&page=1");
  });
});

describe("latest values for all countries", () => {
  it("keeps rows with a value and normalizes them", async () => {
    const fetchMock = vi.fn(() =>
      ok([
        { page: 1, pages: 1 },
        [
          { ...row("JPN", "Japan", "2024", 84.0) },
          { ...row("SSD", "South Sudan", "2024", null) },
          { ...row("WLD", "World", "2023", 73.2) },
          {
            ...row("", "Upper middle income", "2024", 76),
            country: { id: "XT", value: "Upper middle income" },
          },
        ],
      ]),
    );
    vi.stubGlobal("fetch", fetchMock);
    const latest = await fetchLatestAll("SP.DYN.LE00.IN");
    expect(latest).toEqual([
      { code: "JPN", name: "Japan", year: "2024", value: 84 },
      { code: "WLD", name: "World", year: "2023", value: 73.2 },
      // income groups have no ISO3 code and are keyed by their 2-letter id
      { code: "XT", name: "Upper middle income", year: "2024", value: 76 },
    ]);
    expect(fetchMock.mock.calls[0][0]).toContain(
      "/country/all/indicator/SP.DYN.LE00.IN?mrnev=1&format=json&per_page=500",
    );
  });

  it("ranks among eligible countries only, highest first", () => {
    const latest = [
      { code: "WLD", value: 100 },
      { code: "A", value: 3 },
      { code: "B", value: 9 },
      { code: "C", value: 5 },
    ];
    const eligible = new Set(["A", "B", "C"]);
    expect(rankOf(latest, "C", eligible)).toEqual({ rank: 2, of: 3 });
    expect(rankOf(latest, "WLD", eligible)).toBeNull();
  });
});
