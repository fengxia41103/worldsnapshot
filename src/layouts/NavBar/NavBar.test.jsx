import { render, screen } from "@testing-library/react";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import HomeIcon from "@mui/icons-material/Home";

import NavBar from "@Layouts/NavBar";

const items = [
  { href: "/", title: "Home", icon: <HomeIcon /> },
  { href: "/dashboard?theme=mine", title: "My indicators", badge: 3 },
];

const renderNav = (collapsed) =>
  render(
    <MemoryRouter>
      <NavBar items={items} collapsed={collapsed} />
    </MemoryRouter>,
  );

describe("NavBar", () => {
  it("shows labels when expanded", () => {
    renderNav(false);
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows icons only when collapsed, links keep their names", () => {
    renderNav(true);
    expect(screen.queryByText("Home")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/",
    );
    // The pinned count moves onto the icon.
    expect(screen.getByText("3")).toBeInTheDocument();
  });
});
