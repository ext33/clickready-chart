export type ChartSeriesType = "area" | "spline" | "line" | "bar";

export type ChartSeries = {
  id: string;
  label: string;
  type: ChartSeriesType;
  values: number[];
  color: string;
  scaleGroup?: string;
  valuePrefix?: string;
  valueSuffix?: string;
};

export type ChartPoint = {
  x: number;
  y: number;
  raw: number;
};

export type ChartPadding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type ChartModel = {
  plot: {
    x: number;
    y: number;
    width: number;
    height: number;
    baselineY: number;
  };
  xPositions: number[];
  labels: string[];
  pointsBySeries: Record<string, ChartPoint[]>;
};
