import { formatValue } from "@/utils/format";

// One color per World Bank region (ids from the country list).
export const REGION_COLORS = {
  EAS: "#1f77b4",
  ECS: "#9467bd",
  LCN: "#2ca02c",
  MEA: "#ff7f0e",
  NAC: "#d62728",
  SAS: "#8c564b",
  SSF: "#17becf",
};

/**
 * Highcharts options for the Relationships scatter. Pure, so it can be unit tested.
 * `highlight`: Map code -> color for the selected countries (drawn larger, labeled).
 */
export const buildScatterOptions = ({
  points,
  analysis,
  xLabel,
  yLabel,
  highlight = new Map(),
  height = 520,
  onSelect,
}) => {
  const regions = new Map();
  points.forEach((p) => {
    if (!regions.has(p.region)) {
      regions.set(p.region, { name: p.regionName || "Other", data: [] });
    }
    const color = highlight.get(p.code);
    regions.get(p.region).data.push({
      x: p.x,
      y: p.y,
      name: p.name,
      code: p.code,
      xYear: p.xYear,
      yYear: p.yYear,
      ...(color && {
        marker: { radius: 7, lineWidth: 2, lineColor: "#1B2A33" },
        dataLabels: { enabled: true, format: "{point.name}" },
      }),
    });
  });

  const series = [...regions]
    .sort((a, b) => a[1].name.localeCompare(b[1].name))
    .map(([id, r]) => ({
      type: "scatter",
      name: r.name,
      color: REGION_COLORS[id] || "#7f7f7f",
      data: r.data,
    }));
  if (analysis.line) {
    series.push({
      type: "line",
      name: "Trend",
      data: analysis.line,
      color: "#1B2A33",
      dashStyle: "Dash",
      lineWidth: 1.5,
      marker: { enabled: false },
      enableMouseTracking: false,
      showInLegend: false,
    });
  }

  const axis = (label, type) => ({
    type,
    title: { text: label },
    gridLineWidth: 1,
    // One labeled tick per power of ten; the default log ticks overlap.
    ...(type === "logarithmic" && { tickInterval: 1, minorTickInterval: 0.1 }),
    labels: {
      formatter() {
        return formatValue(this.value);
      },
    },
  });

  return {
    chart: { height, zoomType: "xy", style: { fontFamily: "inherit" } },
    title: { text: undefined },
    credits: { enabled: false },
    xAxis: axis(xLabel, analysis.xScale),
    yAxis: axis(yLabel, analysis.yScale),
    legend: { enabled: true },
    tooltip: {
      useHTML: true,
      formatter() {
        const p = this.point;
        return (
          `<b>${p.name}</b><br/>${xLabel}: ${formatValue(p.x)} (${p.xYear})` +
          `<br/>${yLabel}: ${formatValue(p.y)} (${p.yYear})`
        );
      },
    },
    plotOptions: {
      scatter: {
        marker: { radius: 4, symbol: "circle" },
        cursor: onSelect ? "pointer" : undefined,
        point: onSelect
          ? {
              events: {
                click() {
                  onSelect(this.code);
                },
              },
            }
          : undefined,
        dataLabels: { style: { fontWeight: "600", textOutline: "2px white" } },
      },
    },
    series,
  };
};
