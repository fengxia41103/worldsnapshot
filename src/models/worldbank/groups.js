// Topics and sources with their indicator counts, for the browse index pages.

/** [{ name, count }] for every topic, A-Z. An indicator counts once per topic it lists. */
export const topicCounts = (indicators) => {
  const counts = new Map();
  indicators.forEach((i) => {
    const names = new Set(
      (i.topics || [])
        .map((t) => (typeof t?.value === "string" ? t.value.trim() : ""))
        .filter(Boolean),
    );
    names.forEach((n) => counts.set(n, (counts.get(n) || 0) + 1));
  });
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

/** [{ name, count }] for every source, largest first, then A-Z. */
export const sourceCounts = (indicators) => {
  const counts = new Map();
  indicators.forEach((i) => {
    const name =
      typeof i.source?.value === "string" ? i.source.value.trim() : "";
    if (name) counts.set(name, (counts.get(name) || 0) + 1);
  });
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};
