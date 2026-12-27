import { describe, expect, it } from "vitest";

import { sourceName, topicName } from "@Models/worldbank/fields";

describe("indicator fields", () => {
  it("reads the first topic and the source", () => {
    const i = {
      topics: [{ id: "8", value: "Health " }],
      source: { id: "2", value: "World Development Indicators" },
    };
    expect(topicName(i)).toBe("Health");
    expect(sourceName(i)).toBe("World Development Indicators");
  });

  it("returns an empty string for missing or malformed values", () => {
    expect(topicName({ topics: [{}] })).toBe("");
    expect(topicName({ topics: [] })).toBe("");
    expect(topicName({})).toBe("");
    expect(topicName(undefined)).toBe("");
    expect(sourceName({ source: {} })).toBe("");
    expect(sourceName({ source: "x" })).toBe("");
  });
});
