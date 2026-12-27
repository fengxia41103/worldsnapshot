// Curated starting points for the dashboard and home page. Plain data, no React.
// Every indicator here was checked against the World Bank API on 2026-12-27 for the default
// countries (see docs/plans/completed/curated-dashboard-plan.md, Step 0).

export const DEFAULT_COUNTRIES = [
  "USA",
  "CAN",
  "BRA",
  "GBR",
  "DEU",
  "CHN",
  "JPN",
  "IND",
];

export const MAX_COUNTRIES = 12;

// One color per position in the selected country list, so a country keeps its color on every
// chart. Picked for contrast on a light background.
export const COUNTRY_PALETTE = [
  "#1f77b4",
  "#d62728",
  "#2ca02c",
  "#ff7f0e",
  "#9467bd",
  "#e377c2",
  "#17becf",
  "#8c564b",
  "#bcbd22",
  "#393b79",
  "#637939",
  "#7f7f7f",
];

export const countryColors = (codes) =>
  Object.fromEntries(
    codes.map((code, i) => [code, COUNTRY_PALETTE[i % COUNTRY_PALETTE.length]]),
  );

// `label` is a short chart title; the full World Bank name shows as the subtitle.
export const THEMES = [
  {
    id: "economy",
    title: "Economy",
    blurb: "Output, growth, prices and jobs",
    indicators: [
      { id: "NY.GDP.MKTP.CD", label: "GDP (US$)" },
      { id: "NY.GDP.PCAP.CD", label: "GDP per person (US$)" },
      { id: "NY.GDP.MKTP.KD.ZG", label: "GDP growth (%)" },
      { id: "FP.CPI.TOTL.ZG", label: "Inflation (%)" },
      { id: "SL.UEM.TOTL.ZS", label: "Unemployment (%)" },
      { id: "NE.TRD.GNFS.ZS", label: "Trade (% of GDP)" },
    ],
  },
  {
    id: "people",
    title: "People",
    blurb: "Population, births, ageing and cities",
    indicators: [
      { id: "SP.POP.TOTL", label: "Population" },
      { id: "SP.DYN.CBRT.IN", label: "Birth rate (per 1,000)" },
      { id: "SP.DYN.TFRT.IN", label: "Births per woman" },
      { id: "SP.POP.65UP.TO.ZS", label: "Aged 65+ (%)" },
      { id: "SP.URB.TOTL.IN.ZS", label: "Urban population (%)" },
      { id: "SP.POP.GROW", label: "Population growth (%)" },
    ],
  },
  {
    id: "health",
    title: "Health",
    blurb: "How long people live and what care costs",
    indicators: [
      { id: "SP.DYN.LE00.IN", label: "Life expectancy (years)" },
      { id: "SP.DYN.IMRT.IN", label: "Infant mortality (per 1,000)" },
      { id: "SH.XPD.CHEX.GD.ZS", label: "Health spending (% of GDP)" },
      { id: "SH.XPD.CHEX.PC.CD", label: "Health spending per person (US$)" },
    ],
  },
  {
    id: "education",
    title: "Education",
    blurb: "Schooling and public spending on it",
    indicators: [
      { id: "SE.XPD.TOTL.GD.ZS", label: "Education spending (% of GDP)" },
      { id: "SE.TER.ENRR", label: "University enrollment (% gross)" },
      { id: "SE.SEC.ENRR", label: "Secondary enrollment (% gross)" },
    ],
  },
  {
    id: "environment",
    title: "Environment",
    blurb: "Emissions, energy, forests and air",
    indicators: [
      { id: "EN.GHG.CO2.PC.CE.AR5", label: "CO2 per person (t)" },
      { id: "EG.FEC.RNEW.ZS", label: "Renewable energy (% of use)" },
      { id: "AG.LND.FRST.ZS", label: "Forest area (% of land)" },
      { id: "EN.ATM.PM25.MC.M3", label: "PM2.5 air pollution (µg/m³)" },
    ],
  },
  {
    id: "technology",
    title: "Technology",
    blurb: "Internet, mobile, research and high-tech exports",
    indicators: [
      { id: "IT.NET.USER.ZS", label: "Internet users (%)" },
      { id: "IT.CEL.SETS.P2", label: "Mobile subscriptions (per 100)" },
      { id: "IT.NET.BBND.P2", label: "Broadband (per 100)" },
      { id: "GB.XPD.RSDV.GD.ZS", label: "R&D spending (% of GDP)" },
      { id: "TX.VAL.TECH.MF.ZS", label: "High-tech exports (%)" },
    ],
  },
];

// The first tab: one headline indicator per theme, shown as rankings.
export const SNAPSHOT = {
  id: "snapshot",
  title: "Snapshot",
  blurb: "Where the selected countries stand today",
  indicators: [
    { id: "NY.GDP.PCAP.CD", label: "GDP per person (US$)" },
    { id: "NY.GDP.MKTP.KD.ZG", label: "GDP growth (%)" },
    { id: "SP.POP.TOTL", label: "Population" },
    { id: "SP.DYN.CBRT.IN", label: "Birth rate (per 1,000)" },
    { id: "SP.DYN.LE00.IN", label: "Life expectancy (years)" },
    { id: "EN.GHG.CO2.PC.CE.AR5", label: "CO2 per person (t)" },
    { id: "IT.NET.USER.ZS", label: "Internet users (%)" },
    { id: "FP.CPI.TOTL.ZG", label: "Inflation (%)" },
  ],
};

/** Every curated indicator once, in tab order. */
export const CURATED_INDICATORS = [
  ...new Map(
    [SNAPSHOT, ...THEMES].flatMap((t) => t.indicators).map((i) => [i.id, i]),
  ).values(),
];

// Indicators that describe what a country is like, for "most similar countries". Totals are left
// out so a large and a small country with the same profile still match.
export const SIMILARITY_INDICATORS = CURATED_INDICATORS.map((i) => i.id).filter(
  (id) => !["NY.GDP.MKTP.CD", "SP.POP.TOTL"].includes(id),
);

export const findTheme = (id) =>
  [SNAPSHOT, ...THEMES].find((t) => t.id === id) || SNAPSHOT;

/** Short label for a curated indicator, or undefined. */
export const curatedLabel = (indicatorId) =>
  [SNAPSHOT, ...THEMES]
    .flatMap((t) => t.indicators)
    .find((i) => i.id === indicatorId)?.label;

// Shortcuts on the home page for common questions.
export const POPULAR_INDICATORS = [
  "SP.DYN.CBRT.IN",
  "SP.DYN.LE00.IN",
  "NY.GDP.PCAP.CD",
  "FP.CPI.TOTL.ZG",
  "SL.UEM.TOTL.ZS",
  "EN.GHG.CO2.PC.CE.AR5",
  "IT.NET.USER.ZS",
  "SP.POP.65UP.TO.ZS",
];
