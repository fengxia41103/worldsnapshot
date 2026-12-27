import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { DEFAULT_COUNTRIES } from "@Models/catalog";
import { setCountries, WorldBankReducer } from "@Models/worldbank";

import Dashboard from "@Views/Dashboard";

const countries = DEFAULT_COUNTRIES.map((id) => ({
  id,
  name: `Country ${id}`,
  region: { value: "Somewhere" },
}));

const renderAt = (url) => {
  const store = configureStore({ reducer: { wb: WorldBankReducer } });
  store.dispatch(setCountries(countries));
  const router = createMemoryRouter(
    [{ path: "/dashboard", element: <Dashboard /> }],
    {
      initialEntries: [url],
    },
  );
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { store, router };
};

describe("Dashboard", () => {
  it("shows the default countries and the snapshot without any setup", () => {
    renderAt("/dashboard");
    DEFAULT_COUNTRIES.forEach((id) =>
      expect(screen.getByText(`Country ${id}`)).toBeInTheDocument(),
    );
    expect(screen.getByRole("tab", { name: /Snapshot/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Birth rate (per 1,000)")).toBeInTheDocument();
  });

  it("opens the theme from the URL and switches tabs into the URL", () => {
    const { router } = renderAt("/dashboard?theme=health");
    expect(screen.getByText("Life expectancy (years)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Technology/ }));
    const search = new URLSearchParams(router.state.location.search);
    expect(search.get("theme")).toBe("technology");
    expect(search.get("countries")).toBe(DEFAULT_COUNTRIES.join(","));
    expect(screen.getByText("Internet users (%)")).toBeInTheDocument();
  });

  it("removes a country and offers to restore the defaults", () => {
    const { store } = renderAt("/dashboard");
    const chip = screen.getByText("Country JPN").closest(".MuiChip-root");
    fireEvent.click(chip.querySelector(".MuiChip-deleteIcon"));
    expect(store.getState().wb.activeCountries).not.toContain("JPN");

    fireEvent.click(screen.getByText("Default countries"));
    expect(store.getState().wb.activeCountries).toEqual(DEFAULT_COUNTRIES);
  });

  it("selects countries from the URL and writes changes back", () => {
    const { store, router } = renderAt(
      "/dashboard?countries=jpn,usa&theme=health",
    );
    expect(store.getState().wb.activeCountries).toEqual(["JPN", "USA"]);
    expect(screen.queryByText("Country CAN")).not.toBeInTheDocument();

    const chip = screen.getByText("Country USA").closest(".MuiChip-root");
    fireEvent.click(chip.querySelector(".MuiChip-deleteIcon"));
    const search = new URLSearchParams(router.state.location.search);
    expect(search.get("countries")).toBe("JPN");
    expect(search.get("theme")).toBe("health");
  });
});
