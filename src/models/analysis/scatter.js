// Data for the Relationships scatter: join two latest-value lists, fit a line, find outliers.
import {
  axisScale,
  fromScale,
  linearFit,
  pearson,
  toScale,
} from "@Models/analysis/stats";

export const MIN_POINTS = 10;

/**
 * One point per real country with both values.
 * `xLatest`/`yLatest`: [{ code, value, year }] (fetchLatestAll). `countriesById`: Map id -> country.
 */
export const scatterPoints = (xLatest, yLatest, countriesById) => {
  const ys = new Map(yLatest.map((d) => [d.code, d]));
  return xLatest
    .filter((d) => countriesById.has(d.code) && ys.has(d.code))
    .map((d) => {
      const c = countriesById.get(d.code);
      const y = ys.get(d.code);
      return {
        code: d.code,
        name: c.name,
        region: c.region?.id || "",
        regionName: (c.region?.value || "").trim(),
        x: d.value,
        y: y.value,
        xYear: d.year,
        yYear: y.year,
      };
    });
};

/**
 * Axis scales, correlation and trend line on those scales, and the points furthest from the
 * line. Each outlier has `expected`, the y the line predicts for its x.
 */
export const analyzeScatter = (points, { limit = 5 } = {}) => {
  const xScale = axisScale(points.map((p) => p.x));
  const yScale = axisScale(points.map((p) => p.y));
  const result = { xScale, yScale, n: points.length, r: null, line: null };
  if (points.length < MIN_POINTS) return { ...result, above: [], below: [] };

  const tx = toScale(xScale);
  const ty = toScale(yScale);
  const fy = fromScale(yScale);
  const xs = points.map((p) => tx(p.x));
  const ysT = points.map((p) => ty(p.y));
  const fit = linearFit(xs, ysT);
  if (!fit) return { ...result, above: [], below: [] };

  const predict = (x) => fit.slope * tx(x) + fit.intercept;
  const withResidual = points
    .map((p, i) => ({ ...p, residual: ysT[i] - predict(p.x) }))
    .map((p) => ({ ...p, expected: fy(predict(p.x)) }));
  const sorted = [...withResidual].sort((a, b) => b.residual - a.residual);

  const xMin = Math.min(...points.map((p) => p.x));
  const xMax = Math.max(...points.map((p) => p.x));
  return {
    ...result,
    r: pearson(xs, ysT),
    line: [
      [xMin, fy(predict(xMin))],
      [xMax, fy(predict(xMax))],
    ],
    above: sorted.slice(0, limit).filter((p) => p.residual > 0),
    below: sorted
      .slice(-limit)
      .reverse()
      .filter((p) => p.residual < 0),
  };
};

/** Plain-language strength of a correlation. */
export const describeR = (r) => {
  if (r == null) return "";
  const a = Math.abs(r);
  const strength =
    a >= 0.7
      ? "strong"
      : a >= 0.4
        ? "moderate"
        : a >= 0.2
          ? "weak"
          : "no clear";
  if (strength === "no clear") return "no clear relationship";
  return `${strength} ${r > 0 ? "positive" : "negative"} relationship`;
};
