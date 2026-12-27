import { POPULAR_INDICATORS, SNAPSHOT, THEMES } from "@Models/catalog";
import { searchCountries, searchIndicators } from "@Models/worldbank/search";

const themeItem = (t) => ({
  key: `theme-${t.id}`,
  group: "Themes",
  primary: t.title,
  secondary: t.blurb,
  theme: t.id,
  to: `/dashboard?theme=${t.id}`,
});

/**
 * Palette entries for a query, in display order. Each has { key, group, primary, secondary, to }.
 * Empty query: themes and popular indicators. Otherwise: matching themes, countries (5),
 * indicators (8), then a link to the full search page.
 */
export const paletteItems = (query, { countries, indicators }) => {
  const q = query.trim();
  const indicatorItem = (i) => ({
    key: `indicator-${i.id}`,
    group: "Indicators",
    primary: i.name,
    secondary: `${i.source?.value || ""} · ${i.id}`,
    to: `/indicator/${i.id}`,
  });

  if (!q) {
    return [
      ...[SNAPSHOT, ...THEMES].map(themeItem),
      ...POPULAR_INDICATORS.map((id) => indicators.find((i) => i.id === id))
        .filter(Boolean)
        .map((i) => ({ ...indicatorItem(i), group: "Popular indicators" })),
    ];
  }

  const lower = q.toLowerCase();
  return [
    ...[SNAPSHOT, ...THEMES]
      .filter((t) => t.title.toLowerCase().includes(lower))
      .map(themeItem),
    ...searchCountries(countries, q)
      .slice(0, 5)
      .map((c) => ({
        key: `country-${c.id}`,
        group: "Countries",
        primary: c.name,
        secondary: c.region?.value,
        to: `/country/${c.id}`,
      })),
    ...searchIndicators(indicators, q, { limit: 8 }).map(indicatorItem),
    {
      key: "all",
      group: "",
      primary: `See all results for "${q}"`,
      to: `/search?q=${encodeURIComponent(q)}`,
    },
  ];
};
