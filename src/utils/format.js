const SCALES = [
  [1e12, "T"],
  [1e9, "B"],
  [1e6, "M"],
];

/** Compact number for labels: 29.2T, 1.4B, 38.5M, 12,345, 3.21, 0.042. Null shows as "n/a". */
export const formatValue = (value) => {
  if (value === null || value === undefined || Number.isNaN(value))
    return "n/a";
  const abs = Math.abs(value);
  const scale = SCALES.find(([n]) => abs >= n);
  if (scale) {
    const [n, suffix] = scale;
    return `${(value / n).toFixed(1)}${suffix}`;
  }
  if (abs >= 1000) return Math.round(value).toLocaleString("en-US");
  if (abs >= 100) return value.toFixed(0);
  if (abs >= 1) return value.toFixed(1);
  if (abs === 0) return "0";
  return value.toPrecision(2);
};
