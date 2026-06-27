import type { ChartSeries } from "../types/chart";

export const demoLabels = [
  "08.06.2026",
  "09.06.2026",
  "10.06.2026",
  "11.06.2026",
  "12.06.2026",
];

export const demoSeries: ChartSeries[] = [
  {
    id: "cost",
    label: "Cost",
    type: "area",
    color: "#fff176",
    valuePrefix: "$",
    values: [0, 16.4, 25.85, 35.2, 44.36],
  },
  {
    id: "cpa",
    label: "CPA",
    type: "bar",
    color: "#3674ff",
    values: [0, 0.64, 0.86, 1.08, 1.23],
  },
  {
    id: "roi",
    label: "ROI confirmed",
    type: "spline",
    color: "#008b06",
    scaleGroup: "roi",
    values: [248.41, 180.5, 161.47, 146.21, 161.47],
  },
  {
    id: "conversions",
    label: "Conversions",
    type: "line",
    color: "#b000ff",
    values: [0, 15, 30, 33, 36],
  },
];
