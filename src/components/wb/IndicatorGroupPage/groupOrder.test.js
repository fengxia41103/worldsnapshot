import { describe, expect, it } from "vitest";

import { groupOrder } from "./groupOrder";

describe("groupOrder", () => {
  it("puts World Development Indicators first, then A-Z", () => {
    const wdi = { id: "2", value: "World Development Indicators" };
    const other = { id: "11", value: "Africa Development Indicators" };
    const ids = groupOrder([
      { id: "b", name: "Beta", source: other },
      { id: "z", name: "Zeta", source: wdi },
      { id: "a", name: "Alpha", source: wdi },
    ]).map((i) => i.id);
    expect(ids).toEqual(["a", "z", "b"]);
  });
});
