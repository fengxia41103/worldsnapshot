import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";

import ExpandableGridItem from "@Components/ui/ExpandableGridItem";
import Glossary from "@Components/ui/Glossary";
import { buildOptions } from "@Components/ui/HighchartGraph/options";
import NotFoundView from "@Components/ui/NotFoundView";
import SimpleSnackbar from "@Components/ui/SimpleSnackbar";
import {
  buildMapOptions,
  colorAxisType,
} from "@Components/ui/WorldMap/mapOptions";

describe("Glossary", () => {
  const terms = [
    { index: "A", items: [{ id: "a1", name: "Alpha", description: "first" }] },
    {
      index: "B",
      items: [
        {
          id: "b1",
          name: "Beta",
          description: "second",
          more: <span>details</span>,
        },
      ],
    },
  ];

  it("shows one group at a time and switches on tab click", () => {
    render(<Glossary terms={terms} />);
    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("tab")[1]);
    expect(screen.getByText("Beta")).toBeInTheDocument();
  });

  it("expands the more node", () => {
    render(<Glossary terms={[terms[1]]} />);
    expect(screen.queryByText("details")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("Show more"));
    expect(screen.getByText("details")).toBeInTheDocument();
  });

  it("renders nothing without terms", () => {
    const { container } = render(<Glossary terms={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("NotFoundView and SimpleSnackbar", () => {
  it("shows a default 404 message", () => {
    render(<NotFoundView />);
    expect(screen.getByText("Page not found")).toBeInTheDocument();
  });

  it("shows the snackbar message, and nothing without one", () => {
    const { rerender } = render(<SimpleSnackbar msg="Saved" />);
    expect(screen.getByText("Saved")).toBeInTheDocument();
    rerender(<SimpleSnackbar msg="" />);
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
  });
});

describe("WorldMap options", () => {
  it("uses a log scale only for wide positive ranges", () => {
    expect(colorAxisType([1, 2000])).toBe("logarithmic");
    expect(colorAxisType([-1, 2000])).toBe("linear");
    expect(colorAxisType([5, 80])).toBe("linear");
    expect(colorAxisType([])).toBe("linear");
  });

  it("joins World Bank ISO3 codes to map shapes and reports clicks", () => {
    const onSelect = vi.fn();
    const opts = buildMapOptions({
      topology: { type: "Topology" },
      data: [{ code: "JPN", value: 84, year: "2024" }],
      name: "Life expectancy",
      height: 400,
      onSelect,
    });
    const [series] = opts.series;
    expect(opts.chart.map).toEqual({ type: "Topology" });
    expect(series.joinBy).toEqual(["iso-a3", "code"]);
    expect(series.data).toEqual([{ code: "JPN", value: 84, year: "2024" }]);
    series.point.events.click.call({ code: "JPN" });
    expect(onSelect).toHaveBeenCalledWith("JPN");
  });
});

describe("HighchartGraph options", () => {
  it("maps props onto Highcharts options", () => {
    const data = [{ name: "USA", data: [1, null, 3] }];
    const opts = buildOptions({
      title: "GDP",
      type: "line",
      categories: ["2000", "2001", "2002"],
      data,
      footer: "Source: The World Bank",
      legendEnabled: true,
      height: 400,
      keepNegative: true,
    });
    expect(opts.chart).toMatchObject({ type: "line", height: 400 });
    expect(opts.series).toBe(data);
    expect(opts.subtitle.text).toBe("Source: The World Bank");
    expect(opts.plotOptions.line.negativeColor).toBeNull();
  });
});

describe("ExpandableGridItem", () => {
  it("toggles between its size and the full row", () => {
    render(
      <ExpandableGridItem size={{ xs: 12, lg: 6 }}>
        {({ expanded, onToggleExpand }) => (
          <button type="button" onClick={onToggleExpand}>
            {expanded ? "full" : "half"}
          </button>
        )}
      </ExpandableGridItem>,
    );
    const button = screen.getByRole("button");
    const cell = button.parentElement;
    expect(button).toHaveTextContent("half");
    expect(cell.className).toMatch(/grid-lg-6/);
    fireEvent.click(button);
    expect(button).toHaveTextContent("full");
    expect(cell.className).toMatch(/grid-xs-12/);
    expect(cell.className).not.toMatch(/grid-lg-6/);
  });
});
