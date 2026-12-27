import { describe, expect, it } from "vitest";

import { isActiveHref } from "./isActiveHref";

const at = (pathname, search = "") => ({ pathname, search });

describe("isActiveHref", () => {
  it("matches Home only on /", () => {
    expect(isActiveHref("/", at("/"))).toBe(true);
    expect(isActiveHref("/", at("/search"))).toBe(false);
  });

  it("separates the dashboard from its theme links", () => {
    expect(isActiveHref("/dashboard", at("/dashboard"))).toBe(true);
    expect(
      isActiveHref("/dashboard", at("/dashboard", "?theme=snapshot")),
    ).toBe(true);
    expect(isActiveHref("/dashboard", at("/dashboard", "?theme=health"))).toBe(
      false,
    );
    expect(
      isActiveHref(
        "/dashboard?theme=health",
        at("/dashboard", "?theme=health"),
      ),
    ).toBe(true);
    expect(isActiveHref("/dashboard?theme=health", at("/dashboard"))).toBe(
      false,
    );
  });

  it("matches nested paths", () => {
    expect(isActiveHref("/browse/countries", at("/browse/countries"))).toBe(
      true,
    );
  });
});
