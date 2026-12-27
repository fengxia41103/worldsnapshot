import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import IndicatorChartCard from "@Components/wb/IndicatorChartCard";
import {
  rankingChart,
  trendSeries,
} from "@Components/wb/IndicatorChartCard/chartData";

import { clearSeriesCache } from "@Models/worldbank/useIndicatorSeries";

const data = {
  years: ["2020", "2021"],
  series: [
    { code: "USA", name: "United States", values: [1, 2] },
    { code: "CAN", name: "Canada", values: [3, null] },
  ],
};
const colors = { USA: "#111111", CAN: "#222222" };

describe("chart data", () => {
  it("builds one colored line per country", () => {
    expect(trendSeries(data, colors)).toEqual([
      { name: "United States", color: "#111111", data: [1, 2] },
      { name: "Canada", color: "#222222", data: [3, null] },
    ]);
  });

  it("ranks latest values and labels them with the year", () => {
    const { categories, series } = rankingChart(data, colors);
    expect(categories).toEqual(["Canada (2020)", "United States (2021)"]);
    expect(series[0].data).toEqual([
      { y: 3, color: "#222222" },
      { y: 2, color: "#111111" },
    ]);
  });
});

describe("IndicatorChartCard", () => {
  beforeEach(() => clearSeriesCache());
  afterEach(() => vi.unstubAllGlobals());

  const renderCard = () =>
    render(
      <MemoryRouter>
        <IndicatorChartCard
          indicatorId="SP.DYN.CBRT.IN"
          countryCodes={["USA", "CAN"]}
          title="Birth rate"
          lazy={false}
        />
      </MemoryRouter>,
    );

  it("fetches all countries in one request", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([{ page: 1, pages: 1 }, []]),
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    renderCard();
    expect(
      await screen.findByText(/no data for these countries/),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain(
      "/country/USA;CAN/indicator/SP.DYN.CBRT.IN",
    );
  });

  it("shows the API error in the card", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              { message: [{ value: "Indicator was archived" }] },
            ]),
        }),
      ),
    );
    renderCard();
    await waitFor(() =>
      expect(screen.getByText("Indicator was archived")).toBeInTheDocument(),
    );
    expect(screen.getByRole("link", { name: "Birth rate" })).toHaveAttribute(
      "href",
      "/indicator/SP.DYN.CBRT.IN",
    );
  });
});
