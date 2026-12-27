// World Bank API v2 helpers. Every call checks the HTTP status and the World Bank error envelope
// (`[{ message: [{ value }] }]`), so callers get a thrown Error with a readable message.
export const WB_API = "https://api.worldbank.org/v2";

// World Development Indicators. Its indicators are the curated, maintained core set.
export const WDI_SOURCE_ID = "2";

export const fetchWorldBank = async (url, { signal } = {}) => {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    const error = new Error(`World Bank API returned HTTP ${response.status}`);
    // 429 and 5xx are worth retrying; other statuses are not
    error.retryable = response.status === 429 || response.status >= 500;
    throw error;
  }
  const data = await response.json();
  if (Array.isArray(data) && data[0]?.message) {
    const [first] = data[0].message;
    // the API answered: the request itself is wrong (bad id, archived indicator)
    throw new Error(first?.value || "World Bank API error");
  }
  if (!Array.isArray(data) || data.length < 2) {
    throw new Error("Unexpected World Bank API response");
  }
  const [meta, rows] = data;
  return { meta, rows: rows || [] };
};

/**
 * Fetches every page of a list endpoint. The first page tells how many pages exist; the rest
 * are fetched in parallel. `path` is relative to WB_API and may already have a query string.
 */
export const fetchAllPages = async (path, perPage = 20000) => {
  const sep = path.includes("?") ? "&" : "?";
  const pageUrl = (page) =>
    `${WB_API}/${path}${sep}format=json&per_page=${perPage}&page=${page}`;

  const first = await fetchWorldBank(pageUrl(1));
  const pages = Number(first.meta?.pages) || 1;
  if (pages <= 1) return first.rows;

  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, i) => fetchWorldBank(pageUrl(i + 2))),
  );
  return [first.rows, ...rest.map((r) => r.rows)].flat();
};

/**
 * Turns API rows into chart-ready data. Years are ascending strings. Each series keeps the
 * order of `countryCodes`; a missing value is `null` so charts draw a gap.
 */
export const toSeries = (rows, countryCodes) => {
  const years = [...new Set(rows.map((r) => r.date))].sort();
  const byCountry = new Map();
  rows.forEach((r) => {
    const code = r.countryiso3code || r.country?.id;
    if (!byCountry.has(code)) {
      byCountry.set(code, { name: r.country?.value || code, values: {} });
    }
    byCountry.get(code).values[r.date] =
      r.value === null || r.value === undefined ? null : Number(r.value);
  });

  // Drop leading and trailing years where no country has a value.
  const hasValue = (year) =>
    [...byCountry.values()].some((c) => c.values[year] != null);
  let lo = 0;
  let hi = years.length - 1;
  while (lo <= hi && !hasValue(years[lo])) lo += 1;
  while (hi >= lo && !hasValue(years[hi])) hi -= 1;
  const trimmed = years.slice(lo, hi + 1);

  const series = countryCodes
    .filter((code) => byCountry.has(code))
    .map((code) => {
      const { name, values } = byCountry.get(code);
      return {
        code,
        name,
        values: trimmed.map((y) =>
          values[y] === undefined ? null : values[y],
        ),
      };
    });

  const unit = rows.find((r) => r.unit)?.unit || "";
  const indicatorName = rows[0]?.indicator?.value || "";
  return { years: trimmed, series, unit, indicatorName };
};

/** Latest non-null value per country, sorted from highest to lowest. */
export const latestValues = ({ years, series }) =>
  series
    .map((s) => {
      for (let i = s.values.length - 1; i >= 0; i -= 1) {
        if (s.values[i] != null) {
          return {
            code: s.code,
            name: s.name,
            year: years[i],
            value: s.values[i],
          };
        }
      }
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => b.value - a.value);

/** Fetches one indicator for many countries in a single request. */
export const fetchIndicatorSeries = async (
  indicatorId,
  countryCodes,
  { start = 1990, end = new Date().getFullYear(), signal } = {},
) => {
  const codes = countryCodes.join(";");
  const url =
    `${WB_API}/country/${encodeURIComponent(codes).replace(/%3B/g, ";")}` +
    `/indicator/${encodeURIComponent(indicatorId)}` +
    `?format=json&per_page=20000&date=${start}:${end}`;
  const { rows } = await fetchWorldBank(url, { signal });
  return toSeries(rows, countryCodes);
};

/**
 * Most recent non-empty value of one indicator for every country and aggregate, in one request
 * (`mrnev=1`). Returns [{ code, name, year, value }] for rows that have a value.
 */
// per_page=500, not 1000: on 2026-12-27 the World Bank CDN served a cached `per_page=1000`
// response for NE.TRD.GNFS.ZS without CORS headers, which browsers block. 500 covers today's
// 265 rows, and fetchAllPages follows extra pages if the list grows.
export const LATEST_PAGE_SIZE = 500;

export const fetchLatestAll = async (indicatorId) => {
  const rows = await fetchAllPages(
    `country/all/indicator/${encodeURIComponent(indicatorId)}?mrnev=1`,
    LATEST_PAGE_SIZE,
  );
  return (
    rows
      // Income groups have no ISO3 code; their 2-letter id (XD, XT, ...) identifies them.
      .filter(
        (r) =>
          r.value !== null &&
          r.value !== undefined &&
          (r.countryiso3code || r.country?.id),
      )
      .map((r) => ({
        code: r.countryiso3code || r.country.id,
        name: r.country?.value || r.countryiso3code,
        year: r.date,
        value: Number(r.value),
      }))
  );
};

/**
 * Rank of `code` by value, highest = 1, among entries whose code is in `eligible` (a Set of
 * real-country ids, so regions do not count). Returns { rank, of } or null.
 */
export const rankOf = (latest, code, eligible) => {
  const pool = latest
    .filter((l) => eligible.has(l.code))
    .sort((a, b) => b.value - a.value);
  const index = pool.findIndex((l) => l.code === code);
  return index === -1 ? null : { rank: index + 1, of: pool.length };
};
