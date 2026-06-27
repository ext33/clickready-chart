import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { TimeSeriesChart } from "./TimeSeriesChart";
import type { ChartSeries } from "../types/chart";

const labels = ["10.06.2026", "11.06.2026", "12.06.2026"];
const series: ChartSeries[] = [
  {
    id: "cost",
    label: "Cost",
    type: "area",
    color: "#fff17a",
    valuePrefix: "$",
    values: [0, 25.85, 44.36],
  },
  {
    id: "cpa",
    label: "CPA",
    type: "bar",
    color: "#3674ff",
    values: [0, 0.86, 1.23],
  },
  {
    id: "roi",
    label: "ROI confirmed",
    type: "spline",
    color: "#008b06",
    scaleGroup: "roi",
    values: [248.41, 180.5, 161.47],
  },
  {
    id: "conversions",
    label: "Conversions",
    type: "line",
    color: "#b000ff",
    values: [0, 30, 36],
  },
];

describe("TimeSeriesChart", () => {
  it("renders four configured series and the active tooltip", async () => {
    const container = document.createElement("div");
    const root = createRoot(container);

    await act(async () => {
      root.render(<TimeSeriesChart labels={labels} series={series} />);
    });

    expect(container.querySelector('[data-series="cost"]')).not.toBeNull();
    expect(container.querySelector('[data-series="cpa"]')).not.toBeNull();
    expect(container.querySelector('[data-series="roi"]')).not.toBeNull();
    expect(
      container.querySelector('[data-series="conversions"]'),
    ).not.toBeNull();
    expect(container.textContent).toContain("12.06.2026");
    expect(container.textContent).toContain("Cost: $44.36");
    expect(container.textContent).toContain("Conversions: 36");

    await act(async () => {
      root.unmount();
    });
  });
});
