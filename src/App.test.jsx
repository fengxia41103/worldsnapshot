import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "@mui/material";

import App from "@/App";
import theme from "@/theme";

import GlobalStore from "@Models/store";

const countries = [{ id: "USA", iso2Code: "US", name: "United States" }];
const indicators = [{ id: "SP.POP.TOTL", name: "Population", sourceNote: "" }];

describe("App", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url) =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              { page: 1 },
              url.includes("/countries") ? countries : indicators,
            ]),
        }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads reference data into the store and renders the home page", async () => {
    render(
      <Provider store={GlobalStore}>
        <ThemeProvider theme={theme}>
          <App />
        </ThemeProvider>
      </Provider>,
    );

    await waitFor(() => {
      expect(GlobalStore.getState().wb.countryTotal).toBe(1);
      expect(GlobalStore.getState().wb.indicatorTotal).toBe(1);
    });
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(screen.getAllByText(/World Snapshot/i).length).toBeGreaterThan(0);
  });
});
