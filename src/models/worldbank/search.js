import { WDI_SOURCE_ID } from "@Models/worldbank/api";

const tokenize = (query) =>
  query
    .toLowerCase()
    .split(/[\s,]+/)
    .filter((t) => t.length > 0);

export const isWdi = (indicator) =>
  indicator.source?.id === WDI_SOURCE_ID ||
  indicator.source?.value === "World Development Indicators";

/**
 * Ranked indicator search. Every word of the query must appear in the name or the description.
 * Score, high to low: whole phrase in the name, all words in the name, WDI source, shorter name.
 * Returns indicators, best first. An empty query returns [].
 */
export const searchIndicators = (indicators, query, { limit } = {}) => {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  const phrase = tokens.join(" ");

  const scored = [];
  indicators.forEach((indicator) => {
    const name = indicator.name.toLowerCase();
    const description = (
      indicator.description ||
      indicator.sourceNote ||
      ""
    ).toLowerCase();
    if (!tokens.every((t) => name.includes(t) || description.includes(t))) {
      return;
    }
    let score = 0;
    if (name.includes(phrase)) score += 100;
    if (name.startsWith(tokens[0])) score += 20;
    if (tokens.every((t) => name.includes(t))) score += 50;
    if (isWdi(indicator)) score += 40;
    scored.push({ indicator, score });
  });

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      a.indicator.name.length - b.indicator.name.length ||
      a.indicator.name.localeCompare(b.indicator.name),
  );
  const result = scored.map((s) => s.indicator);
  return limit ? result.slice(0, limit) : result;
};

/** Case-insensitive country match on name, ISO3 id or ISO2 code. */
export const searchCountries = (countries, query) => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return countries.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.id.toLowerCase() === q ||
      (c.iso2Code || "").toLowerCase() === q,
  );
};

const idPrefix = (id) => id.split(".").slice(0, 2).join(".");

/**
 * Indicators related to `indicator`: shared topics weigh most, then the World Development
 * Indicators source, then the same id prefix (SP.DYN, NY.GDP). Excludes the indicator itself.
 */
export const relatedIndicators = (indicators, indicator, limit = 8) => {
  const topics = new Set(
    (indicator.topics || []).map((t) => t.id).filter(Boolean),
  );
  const prefix = idPrefix(indicator.id);

  return indicators
    .filter((i) => i.id !== indicator.id)
    .map((i) => {
      const shared = (i.topics || []).filter((t) => topics.has(t.id)).length;
      const samePrefix = idPrefix(i.id) === prefix;
      if (shared === 0 && !samePrefix) return null;
      // one shared topic (20) outweighs WDI plus prefix (8 + 5)
      const score = shared * 20 + (isWdi(i) ? 8 : 0) + (samePrefix ? 5 : 0);
      return { i, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.i.name.length - b.i.name.length)
    .slice(0, limit)
    .map((x) => x.i);
};
