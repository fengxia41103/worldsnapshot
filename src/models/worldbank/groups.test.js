import { describe, expect, it } from "vitest";

import { sourceCounts, topicCounts } from "@Models/worldbank/groups";

const indicators = [
  {
    topics: [{ value: "Health " }, { value: "Gender" }],
    source: { value: "WDI" },
  },
  {
    topics: [{ value: "Health" }, { value: "Health" }],
    source: { value: "WDI" },
  },
  { topics: [{}], source: { value: "Doing Business" } },
  { source: {} },
];

describe("browse groups", () => {
  it("counts each indicator once per topic, A-Z, skipping bad entries", () => {
    expect(topicCounts(indicators)).toEqual([
      { name: "Gender", count: 1 },
      { name: "Health", count: 2 },
    ]);
  });

  it("counts sources, largest first", () => {
    expect(sourceCounts(indicators)).toEqual([
      { name: "WDI", count: 2 },
      { name: "Doing Business", count: 1 },
    ]);
  });
});
