import { BRAND } from "@/theme/brand";
import { formatValue } from "@/utils/format";

/** Linear scale, unless every value is positive and they span more than two orders of magnitude. */
export const colorAxisType = (values) => {
  if (values.length === 0) return "linear";
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min > 0 && max / min > 100 ? "logarithmic" : "linear";
};

/** Highcharts Maps options. Pure, so it can be unit tested. */
export const buildMapOptions = ({
  topology,
  data,
  name,
  height,
  onSelect,
}) => ({
  chart: { map: topology, height, style: { fontFamily: "inherit" } },
  title: { text: undefined },
  credits: { enabled: false },
  mapNavigation: {
    enabled: true,
    enableMouseWheelZoom: false,
    buttonOptions: { verticalAlign: "bottom" },
  },
  colorAxis: {
    type: colorAxisType(data.map((d) => d.value)),
    minColor: BRAND.mist,
    maxColor: BRAND.navy,
    labels: {
      formatter() {
        return formatValue(this.value);
      },
    },
  },
  legend: { layout: "horizontal", align: "center", verticalAlign: "bottom" },
  tooltip: {
    formatter() {
      const { point } = this;
      return point.value == null
        ? `<b>${point.name}</b><br/>No data`
        : `<b>${point.name}</b> (${point.year})<br/>${formatValue(point.value)}`;
    },
  },
  series: [
    {
      type: "map",
      name,
      joinBy: ["iso-a3", "code"],
      data: data.map((d) => ({ code: d.code, value: d.value, year: d.year })),
      nullColor: "#EEEEEE",
      borderColor: "#ffffff",
      borderWidth: 0.5,
      states: { hover: { color: BRAND.gold } },
      cursor: onSelect ? "pointer" : undefined,
      point: {
        events: {
          click() {
            if (onSelect && this.code) onSelect(this.code);
          },
        },
      },
    },
  ],
});
