import type {
  ChartModel,
  ChartPadding,
  ChartPoint,
  ChartSeries,
} from "../types/chart";

type BuildChartModelArgs = {
  series: ChartSeries[];
  labels: string[];
  width: number;
  height: number;
  padding: ChartPadding;
};

type Domain = {
  min: number;
  max: number;
};

const PRIMARY_GROUP = "primary";

export function buildChartModel({
  series,
  labels,
  width,
  height,
  padding,
}: BuildChartModelArgs): ChartModel {
  validateInputs(series, labels);

  const plot = {
    x: padding.left,
    y: padding.top,
    width: width - padding.left - padding.right,
    height: height - padding.top - padding.bottom,
    baselineY: height - padding.bottom,
  };

  const xStep = labels.length > 1 ? plot.width / (labels.length - 1) : 0;
  const xPositions = labels.map((_, index) =>
    roundCoordinate(plot.x + index * xStep),
  );
  const domains = buildDomains(series);
  const pointsBySeries = Object.fromEntries(
    series.map((item) => {
      const group = item.scaleGroup ?? PRIMARY_GROUP;
      const domain = domains.get(group);

      if (!domain) {
        throw new Error(`Missing domain for scale group "${group}".`);
      }

      return [
        item.id,
        item.values.map((value, index) => ({
          x: xPositions[index],
          y: roundCoordinate(valueToY(value, domain, plot.y, plot.height)),
          raw: value,
        })),
      ];
    }),
  );

  return {
    plot,
    xPositions,
    labels,
    pointsBySeries,
  };
}

export function findNearestPointIndex(positions: number[], x: number): number {
  if (positions.length === 0) {
    return -1;
  }

  let nearestIndex = 0;
  let nearestDistance = Math.abs(positions[0] - x);

  for (let index = 1; index < positions.length; index += 1) {
    const distance = Math.abs(positions[index] - x);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  }

  return nearestIndex;
}

export function makeLinearPath(points: ChartPoint[]): string {
  return points
    .map((point, index) => {
      const command = index === 0 ? "M" : "L";
      return `${command}${point.x} ${point.y}`;
    })
    .join(" ");
}

export function makeAreaPath(points: ChartPoint[], baselineY: number): string {
  if (points.length === 0) {
    return "";
  }

  const first = points[0];
  const last = points[points.length - 1];
  const areaLine = points
    .map((point) => `L${point.x} ${point.y}`)
    .join(" ");

  return [
    `M${first.x} ${baselineY}`,
    areaLine,
    `L${last.x} ${baselineY}`,
    "Z",
  ].join(" ");
}

export function makeSplinePath(points: ChartPoint[]): string {
  if (points.length < 2) {
    return makeLinearPath(points);
  }

  const path = [`M${points[0].x} ${points[0].y}`];

  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const previous = points[index - 1] ?? current;
    const afterNext = points[index + 2] ?? next;
    const tension = 0.22;
    const cp1 = {
      x: current.x + (next.x - previous.x) * tension,
      y: current.y + (next.y - previous.y) * tension,
    };
    const cp2 = {
      x: next.x - (afterNext.x - current.x) * tension,
      y: next.y - (afterNext.y - current.y) * tension,
    };

    path.push(
      `C${roundCoordinate(cp1.x)} ${roundCoordinate(cp1.y)} ${roundCoordinate(
        cp2.x,
      )} ${roundCoordinate(cp2.y)} ${next.x} ${next.y}`,
    );
  }

  return path.join(" ");
}

function validateInputs(series: ChartSeries[], labels: string[]): void {
  if (series.length === 0) {
    throw new Error("TimeSeriesChart requires at least one series.");
  }

  if (labels.length === 0) {
    throw new Error("TimeSeriesChart requires at least one label.");
  }

  for (const item of series) {
    if (item.values.length !== labels.length) {
      throw new Error(
        `Series "${item.id}" has ${item.values.length} values, expected ${labels.length}.`,
      );
    }
  }
}

function buildDomains(series: ChartSeries[]): Map<string, Domain> {
  const groupedValues = new Map<string, number[]>();

  for (const item of series) {
    const group = item.scaleGroup ?? PRIMARY_GROUP;
    const values = groupedValues.get(group) ?? [];
    values.push(...item.values);
    groupedValues.set(group, values);
  }

  return new Map(
    Array.from(groupedValues.entries()).map(([group, values]) => [
      group,
      buildDomain(values, group === PRIMARY_GROUP),
    ]),
  );
}

function buildDomain(values: number[], includeZero: boolean): Domain {
  let min = values[0];
  let max = values[0];

  for (const value of values) {
    min = Math.min(min, value);
    max = Math.max(max, value);
  }

  if (includeZero) {
    min = Math.min(0, min);
  }

  if (min === max) {
    max = min + 1;
  }

  const range = max - min;
  const topPadding = includeZero ? range * 0.14 : range * 0.16;
  const bottomPadding = includeZero ? 0 : range * 0.1;

  return {
    min: min - bottomPadding,
    max: max + topPadding,
  };
}

function valueToY(
  value: number,
  domain: Domain,
  plotTop: number,
  plotHeight: number,
): number {
  const normalized = (value - domain.min) / (domain.max - domain.min);
  return plotTop + plotHeight - normalized * plotHeight;
}

function roundCoordinate(value: number): number {
  return Number(value.toFixed(2));
}
