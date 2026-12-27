import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import GroupIndex from "@Components/wb/GroupIndex";

import { setIndicators, WorldBankReducer } from "@Models/worldbank";

const renderIndex = (kind) => {
  const store = configureStore({ reducer: { wb: WorldBankReducer } });
  store.dispatch(
    setIndicators([
      { id: "A", topics: [{ value: "Health" }], source: { value: "WDI" } },
      { id: "B", topics: [{ value: "Trade" }], source: { value: "WDI" } },
    ]),
  );
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <GroupIndex kind={kind} />
      </MemoryRouter>
    </Provider>,
  );
};

describe("GroupIndex", () => {
  it("lists topics with counts and filters them", () => {
    renderIndex("topics");
    expect(screen.getByText("Health")).toBeInTheDocument();
    expect(screen.getByText("Trade")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Filter topics"), {
      target: { value: "hea" },
    });
    expect(screen.queryByText("Trade")).not.toBeInTheDocument();
  });

  it("lists sources", () => {
    renderIndex("sources");
    expect(screen.getByText("WDI")).toBeInTheDocument();
    expect(screen.getByText("2 indicators")).toBeInTheDocument();
  });
});
