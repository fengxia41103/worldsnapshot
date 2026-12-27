import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import CommandPalette from "@Components/wb/CommandPalette";
import { paletteItems } from "@Components/wb/CommandPalette/items";

import {
  setCountries,
  setIndicators,
  WorldBankReducer,
} from "@Models/worldbank";

const countries = [
  { id: "JPN", iso2Code: "JP", name: "Japan", region: { value: "East Asia" } },
];
const indicators = [
  {
    id: "SP.DYN.CBRT.IN",
    name: "Birth rate, crude (per 1,000 people)",
    source: { id: "2", value: "World Development Indicators" },
  },
];

describe("paletteItems", () => {
  it("offers themes and popular indicators for an empty query", () => {
    const items = paletteItems("", { countries, indicators });
    expect(items[0]).toMatchObject({
      group: "Themes",
      to: "/dashboard?theme=snapshot",
    });
    expect(items.some((i) => i.group === "Popular indicators")).toBe(true);
  });

  it("finds countries, indicators and themes, and links to full search", () => {
    expect(
      paletteItems("japan", { countries, indicators }).map((i) => i.to),
    ).toEqual(["/country/JPN", "/search?q=japan"]);
    expect(paletteItems("birth rate", { countries, indicators })[0].to).toBe(
      "/indicator/SP.DYN.CBRT.IN",
    );
    expect(paletteItems("heal", { countries, indicators })[0].to).toBe(
      "/dashboard?theme=health",
    );
  });
});

describe("CommandPalette", () => {
  it("navigates with the keyboard", () => {
    const store = configureStore({ reducer: { wb: WorldBankReducer } });
    store.dispatch(setCountries(countries));
    store.dispatch(
      setIndicators(indicators.map((i) => ({ ...i, sourceNote: "" }))),
    );
    const onClose = vi.fn();
    const router = createMemoryRouter(
      [{ path: "*", element: <CommandPalette open onClose={onClose} /> }],
      { initialEntries: ["/"] },
    );
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    const input = screen.getByRole("textbox", { name: "Search" });
    fireEvent.change(input, { target: { value: "jap" } });
    expect(screen.getByRole("option", { name: /Japan/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(
      screen.getByRole("option", { name: /See all results/ }),
    ).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(router.state.location.pathname).toBe("/country/JPN");
    expect(onClose).toHaveBeenCalled();
  });
});
