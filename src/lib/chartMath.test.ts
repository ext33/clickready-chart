import { describe, expect, it } from "vitest";
import {
  buildChartModel,
  findNearestPointIndex,
  makeAreaPath,
  makeLinearPath,
} from "./chartMath";
import type { ChartSeries } from "../types/chart";

const series: ChartSeries[] = [
  {
    id: "cost",
    label: "Cost",
    type: "area",
    color: "#ffef78",
    values: [0, 25.85, 44.36],
  },
  {
    id: "cpa",
    label: "CPA",
    type: "bar",
    color: "#3f73ff",
    values: [0, 0.86, 1.23],
  },
  {
    id: "roi",
    label: "ROI confirmed",
    type: "spline",
    color: "#008d06",
    scaleGroup: "roi",
    values: [210.1, 180.5, 161.47],
  },
  {
    id: "conversions",
    label: "Conversions",
    type: "line",
    color: "#ad00ff",
    values: [0, 30, 36],
  },
];

describe("chart math", () => {
  it("normalizes each series into chart points with independent scale groups", () => {
    const model = buildChartModel({
      series,
      labels: ["10.06.2026", "11.06.2026", "12.06.2026"],
      width: 600,
      height: 300,
      padding: { top: 44, right: 56, bottom: 48, left: 60 },
    });

    expect(model.pointsBySeries.cost).toHaveLength(3);
    expect(model.pointsBySeries.conversions[1].raw).toBe(30);
    expect(model.pointsBySeries.cost[2].x).toBeGreaterThan(model.pointsBySeries.cost[0].x);
    expect(model.pointsBySeries.cost[2].y).toBeLessThan(model.pointsBySeries.cost[1].y);
    expect(model.pointsBySeries.roi[1].y).not.toBe(model.pointsBySeries.conversions[1].y);
    expect(model.xPositions).toEqual(
      model.pointsBySeries.cost.map((point) => point.x),
    );
  });

  it("finds the nearest index for pointer x coordinate", () => {
    const positions = [120, 260, 500];

    expect(findNearestPointIndex(positions, 111)).toBe(0);
    expect(findNearestPointIndex(positions, 310)).toBe(1);
    expect(findNearestPointIndex(positions, 470)).toBe(2);
  });

  it("builds line and area svg paths from points", () => {
    const points = [
      { x: 10, y: 90, raw: 0 },
      { x: 50, y: 40, raw: 10 },
      { x: 90, y: 20, raw: 15 },
    ];

    expect(makeLinearPath(points)).toBe("M10 90 L50 40 L90 20");
    expect(makeAreaPath(points, 100)).toBe(
      "M10 100 L10 90 L50 40 L90 20 L90 100 Z",
    );
  });
});
