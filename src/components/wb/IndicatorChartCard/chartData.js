import { latestValues } from "@Models/worldbank/api";

/** Highcharts series for the trend view, one line per country in its fixed color. */
export const trendSeries = (data, colors) =>
  data.series.map((s) => ({
    name: s.name,
    color: colors[s.code],
    data: s.values,
  }));

/** Categories and series for the ranking view: latest value per country, highest first. */
export const rankingChart = (data, colors) => {
  const latest = latestValues(data);
  return {
    categories: latest.map((l) => `${l.name} (${l.year})`),
    series: [
      {
        name: "Latest value",
        data: latest.map((l) => ({ y: l.value, color: colors[l.code] })),
      },
    ],
  };
};
