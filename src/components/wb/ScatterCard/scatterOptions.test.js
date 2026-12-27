import { describe, expect, it, vi } from "vitest";

import { buildScatterOptions } from "@Components/wb/ScatterCard/scatterOptions";

const points = [
  {
    code: "USA",
    name: "United States",
    region: "NAC",
    regionName: "North America",
    x: 80000,
    y: 79,
    xYear: "2024",
    yYear: "2023",
  },
  {
    code: "IND",
    name: "India",
    region: "SAS",
    regionName: "South Asia",
    x: 2500,
    y: 72,
    xYear: "2024",
    yYear: "2023",
  },
];
const analysis = {
  xScale: "logarithmic",
  yScale: "linear",
  line: [
    [2500, 70],
    [80000, 80],
  ],
};

describe("buildScatterOptions", () => {
  it("makes one series per region plus a trend line, on the analysis scales", () => {
    const o = buildScatterOptions({
      points,
      analysis,
      xLabel: "GDP",
      yLabel: "Life",
    });
    expect(o.xAxis.type).toBe("logarithmic");
    expect(o.xAxis.tickInterval).toBe(1);
    expect(o.yAxis.tickInterval).toBeUndefined();
    expect(o.yAxis.type).toBe("linear");
    expect(o.series.map((s) => s.name)).toEqual([
      "North America",
      "South Asia",
      "Trend",
    ]);
    expect(o.series[2].enableMouseTracking).toBe(false);
  });

  it("labels highlighted countries and opens a profile on click", () => {
    const onSelect = vi.fn();
    const o = buildScatterOptions({
      points,
      analysis: { ...analysis, line: null },
      xLabel: "GDP",
      yLabel: "Life",
      highlight: new Map([["IND", "#000"]]),
      onSelect,
    });
    expect(o.series).toHaveLength(2);
    const india = o.series[1].data[0];
    expect(india.dataLabels.enabled).toBe(true);
    expect(o.series[0].data[0].dataLabels).toBeUndefined();
    o.plotOptions.scatter.point.events.click.call({ code: "IND" });
    expect(onSelect).toHaveBeenCalledWith("IND");
  });
});
