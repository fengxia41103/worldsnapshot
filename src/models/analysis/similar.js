// "Most similar countries": nearest neighbours across many indicators.
import { axisScale, toScale, zScores } from "@Models/analysis/stats";

/**
 * Countries closest to `code`. `datasets`: [[{ code, value }]] (one fetchLatestAll result per
 * indicator). `eligible`: Set of real-country codes. Each indicator is log-transformed when it
 * would get a log axis, then z-scored across eligible countries, so every indicator weighs the
 * same. Distance is the root mean square difference over the indicators both countries have.
 * A candidate must share at least `minShare` of the target's indicators.
 * Returns [{ code, distance, shared }], closest first.
 */
export const similarCountries = (
  code,
  datasets,
  eligible,
  { limit = 5, minShare = 0.6, minIndicators = 3 } = {},
) => {
  const scored = datasets
    .map((rows) => {
      const values = new Map(
        rows
          .filter((r) => eligible.has(r.code) && Number.isFinite(r.value))
          .map((r) => [r.code, r.value]),
      );
      const t = toScale(axisScale([...values.values()]));
      return zScores(new Map([...values].map(([k, v]) => [k, t(v)])));
    })
    .filter(Boolean);

  const own = scored.filter((z) => z.has(code));
  if (own.length < minIndicators) return [];

  const results = [];
  eligible.forEach((other) => {
    if (other === code) return;
    let sum = 0;
    let shared = 0;
    own.forEach((z) => {
      if (z.has(other)) {
        sum += (z.get(code) - z.get(other)) ** 2;
        shared += 1;
      }
    });
    if (shared >= minIndicators && shared / own.length >= minShare) {
      results.push({ code: other, distance: Math.sqrt(sum / shared), shared });
    }
  });
  return results
    .sort((a, b) => a.distance - b.distance || a.code.localeCompare(b.code))
    .slice(0, limit);
};
