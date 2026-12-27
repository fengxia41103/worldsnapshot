// The groups a country belongs to, as codes that indicator requests understand.
//
// Regions come back with ISO3 ids (LCN, NAC, ...). Income groups come back with an empty
// countryiso3code and only the 2-letter id (XD high, XT upper middle, XN lower middle, XM low),
// so they are referenced by `incomeLevel.iso2code`. "INX" means not classified.

/** [{ code, label, kind }] for region, income group and World; skips what is missing. */
export const peerGroups = (country) => {
  if (!country || country.region?.value?.trim() === "Aggregates") return [];
  const out = [];
  const region = country.region;
  if (region?.id && region.value) {
    out.push({ code: region.id, label: region.value.trim(), kind: "region" });
  }
  const income = country.incomeLevel;
  if (income?.iso2code && income.id !== "INX" && income.value) {
    out.push({
      code: income.iso2code,
      label: income.value.trim(),
      kind: "income",
    });
  }
  out.push({ code: "WLD", label: "World", kind: "world" });
  return out;
};
