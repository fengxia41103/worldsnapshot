import { formatValue } from "@/utils/format";

const NEGATIVE_COLOR = "#d52349";

/** Highcharts options for HighchartGraph. Pure, so it can be unit tested. */
export const buildOptions = ({
  title,
  type,
  categories,
  data,
  footer,
  xLabel,
  yLabel,
  legendEnabled,
  height,
  keepNegative,
  dataLabels = false,
}) => ({
  chart: { type, height, zoomType: "xy", style: { fontFamily: "inherit" } },
  title: { text: title },
  subtitle: { text: footer },
  credits: { enabled: false },
  xAxis: {
    categories,
    crosshair: true,
    title: { text: xLabel || "" },
  },
  yAxis: {
    title: { text: yLabel || "" },
    // room for value labels at the end of the longest bar
    maxPadding: dataLabels ? 0.15 : 0.05,
    labels: {
      formatter() {
        return formatValue(this.value);
      },
    },
  },
  tooltip: {
    shared: true,
    pointFormatter() {
      return `<span style="color:${this.color}">\u25CF</span> ${
        this.series.name
      }: <b>${formatValue(this.y)}</b><br/>`;
    },
  },
  plotOptions: {
    series: {
      marker: { enabled: false },
      // null stays a gap instead of a line to zero
      connectNulls: false,
      dataLabels: {
        enabled: dataLabels,
        formatter() {
          return formatValue(this.y);
        },
      },
    },
    pie: {
      allowPointSelect: true,
      cursor: "pointer",
      dataLabels: {
        enabled: true,
        format: "<b>{point.name}</b>: {point.percentage:.1f} %",
      },
    },
    column: {
      pointPadding: 0.2,
      borderWidth: 0,
      negativeColor: keepNegative ? null : NEGATIVE_COLOR,
    },
    bar: {
      borderWidth: 0,
      negativeColor: keepNegative ? null : NEGATIVE_COLOR,
    },
    line: { negativeColor: keepNegative ? null : NEGATIVE_COLOR },
    scatter: { marker: { radius: 5 } },
  },
  legend: { enabled: legendEnabled },
  series: data,
});
