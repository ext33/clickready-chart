# ClickReady Time Series Chart

React 19 + TypeScript implementation of the four-series chart from the reference:
`area`, `spline`, `line`, and `bar`.

## Run

```bash
npm install
npm run dev
```

Vite will print the local URL, usually `http://127.0.0.1:5173/`.

## Use With Four Time Series

```tsx
import { TimeSeriesChart } from "./src/components/TimeSeriesChart";
import type { ChartSeries } from "./src/types/chart";

const labels = [
  "10.06.2026",
  "11.06.2026",
  "12.06.2026",
  "13.06.2026",
  "14.06.2026",
];

const series: ChartSeries[] = [
  {
    id: "cost",
    label: "Cost",
    type: "area",
    color: "#fff176",
    valuePrefix: "$",
    values: [0, 25.85, 44.36, 60.2, 73.15],
  },
  {
    id: "cpa",
    label: "CPA",
    type: "bar",
    color: "#3674ff",
    values: [0, 0.86, 1.23, 1.08, 1.37],
  },
  {
    id: "roi",
    label: "ROI confirmed",
    type: "spline",
    color: "#008b06",
    scaleGroup: "roi",
    values: [248.41, 180.5, 161.47, 146.21, 176.34],
  },
  {
    id: "conversions",
    label: "Conversions",
    type: "line",
    color: "#b000ff",
    values: [0, 30, 36, 40, 65],
  },
];

export function Example() {
  return <TimeSeriesChart labels={labels} series={series} />;
}
```

`labels.length` must match every `series[i].values.length`.

Use `scaleGroup` when a series needs a separate vertical scale. The demo keeps
`cost`, `cpa`, and `conversions` on the primary scale, while `roi` is normalized
independently to match the reference behavior.

## Checks

```bash
npm test
npm run build
```
