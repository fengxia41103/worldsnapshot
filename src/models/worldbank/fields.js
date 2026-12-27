// Display names from World Bank indicator records. The API is not consistent: `topics` can be
// missing, empty, or hold `{}` (e.g. ytil_some_dfcl_urb), so always return a string.
const text = (v) => (typeof v === "string" ? v.trim() : "");

/** First topic name, or "". */
export const topicName = (indicator) => text(indicator?.topics?.[0]?.value);

/** Source name, or "". */
export const sourceName = (indicator) => text(indicator?.source?.value);
