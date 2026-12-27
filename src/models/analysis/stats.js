// Small statistics helpers for the analysis views. Pure functions, no dependencies.

/**
 * "logarithmic" when every value is positive and they span more than 100x, else "linear".
 * The same rule colors the world map and picks scatter axes.
 */
export const axisScale = (values) => {
  if (values.length === 0) return "linear";
  let min = Infinity;
  let max = -Infinity;
  values.forEach((v) => {
    if (v < min) min = v;
    if (v > max) max = v;
  });
  return min > 0 && max / min > 100 ? "logarithmic" : "linear";
};

/** Maps a value onto the axis scale, so fits and distances match what the chart shows. */
export const toScale = (scale) =>
  scale === "logarithmic" ? (v) => Math.log10(v) : (v) => v;

export const fromScale = (scale) =>
  scale === "logarithmic" ? (v) => 10 ** v : (v) => v;

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Pearson correlation, or null with fewer than 3 points or no spread. */
export const pearson = (xs, ys) => {
  if (xs.length < 3 || xs.length !== ys.length) return null;
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  xs.forEach((x, i) => {
    const dx = x - mx;
    const dy = ys[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  });
  if (sxx === 0 || syy === 0) return null;
  return sxy / Math.sqrt(sxx * syy);
};

/** Least-squares line { slope, intercept }, or null with fewer than 2 points or no x spread. */
export const linearFit = (xs, ys) => {
  if (xs.length < 2 || xs.length !== ys.length) return null;
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  xs.forEach((x, i) => {
    sxy += (x - mx) * (ys[i] - my);
    sxx += (x - mx) ** 2;
  });
  if (sxx === 0) return null;
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx };
};

/** z-scores keyed like the input Map, or null when there is no spread. */
export const zScores = (valuesByKey) => {
  const values = [...valuesByKey.values()];
  if (values.length < 2) return null;
  const m = mean(values);
  const sd = Math.sqrt(mean(values.map((v) => (v - m) ** 2)));
  if (sd === 0) return null;
  return new Map([...valuesByKey].map(([k, v]) => [k, (v - m) / sd]));
};
