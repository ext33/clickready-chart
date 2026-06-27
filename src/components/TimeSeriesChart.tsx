import { useMemo, useRef, useState } from "react";
import {
  buildChartModel,
  findNearestPointIndex,
  makeAreaPath,
  makeLinearPath,
  makeSplinePath,
} from "../lib/chartMath";
import type { ChartSeries } from "../types/chart";
import "./TimeSeriesChart.css";

type TimeSeriesChartProps = {
  labels: string[];
  series: ChartSeries[];
  className?: string;
  width?: number;
  height?: number;
};

const DEFAULT_WIDTH = 590;
const DEFAULT_HEIGHT = 294;
const PADDING = {
  top: 44,
  right: 56,
  bottom: 0,
  left: 58,
};

export function TimeSeriesChart({
  labels,
  series,
  className,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}: TimeSeriesChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, labels.length - 1),
  );
  const model = useMemo(
    () => buildChartModel({ labels, series, width, height, padding: PADDING }),
    [height, labels, series, width],
  );
  const activeX = model.xPositions[activeIndex] ?? model.xPositions[0] ?? 0;
  const tooltipPosition = getTooltipPosition(activeX, width, height);
  const classNames = ["time-series-chart", className].filter(Boolean).join(" ");

  function handlePointerMove(event: React.PointerEvent<SVGSVGElement>) {
    const bounds = svgRef.current?.getBoundingClientRect();

    if (!bounds) {
      return;
    }

    const localX = ((event.clientX - bounds.left) / bounds.width) * width;
    setActiveIndex(findNearestPointIndex(model.xPositions, localX));
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }

    event.preventDefault();
    setActiveIndex((current) => {
      const next = event.key === "ArrowLeft" ? current - 1 : current + 1;
      return Math.min(Math.max(next, 0), labels.length - 1);
    });
  }

  return (
    <div
      aria-label="Time series chart"
      className={classNames}
      onKeyDown={handleKeyDown}
      role="application"
      style={
        {
          "--chart-width": `${width}`,
          "--chart-height": `${height}`,
          "--tooltip-left": `${tooltipPosition.left}%`,
          "--tooltip-top": `${tooltipPosition.top}%`,
        } as React.CSSProperties
      }
      tabIndex={0}
    >
      <svg
        className="time-series-chart__svg"
        data-testid="time-series-chart-svg"
        height={height}
        onPointerMove={handlePointerMove}
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
      >
        <rect
          className="time-series-chart__plot"
          height={height}
          width={width}
          x="0"
          y="0"
        />
        <rect
          className="time-series-chart__hover-band"
          height={height}
          width="42"
          x={activeX - 21}
          y="0"
        />
        {series.map((item) => (
          <SeriesShape
            activeIndex={activeIndex}
            baselineY={model.plot.baselineY}
            key={item.id}
            points={model.pointsBySeries[item.id] ?? []}
            series={item}
          />
        ))}
        <rect
          aria-hidden="true"
          className="time-series-chart__hit-area"
          height={height}
          width={width}
          x="0"
          y="0"
        />
      </svg>
      <Tooltip activeIndex={activeIndex} labels={labels} series={series} />
    </div>
  );
}

type SeriesShapeProps = {
  activeIndex: number;
  baselineY: number;
  points: ReturnType<typeof buildChartModel>["pointsBySeries"][string];
  series: ChartSeries;
};

function SeriesShape({
  activeIndex,
  baselineY,
  points,
  series,
}: SeriesShapeProps) {
  if (series.type === "area") {
    return (
      <g data-series={series.id}>
        <path
          className="time-series-chart__area"
          d={makeAreaPath(points, baselineY)}
          fill={series.color}
        />
        <ActiveCircle
          className="time-series-chart__area-point"
          color={series.color}
          point={points[activeIndex]}
        />
      </g>
    );
  }

  if (series.type === "bar") {
    return (
      <g data-series={series.id}>
        {points.map((point, index) => (
          <rect
            className="time-series-chart__bar"
            fill={series.color}
            height={Math.max(4, baselineY - point.y)}
            key={`${series.id}-${index}`}
            rx="3"
            width="36"
            x={point.x - 18}
            y={Math.min(point.y, baselineY - 4)}
          />
        ))}
      </g>
    );
  }

  if (series.type === "spline") {
    return (
      <g data-series={series.id}>
        <path
          className="time-series-chart__spline"
          d={makeSplinePath(points)}
          stroke={series.color}
        />
        <ActiveCircle
          className="time-series-chart__spline-point"
          color={series.color}
          point={points[activeIndex]}
        />
      </g>
    );
  }

  return (
    <g data-series={series.id}>
      <path
        className="time-series-chart__line"
        d={makeLinearPath(points)}
        stroke={series.color}
      />
      {points.map((point, index) => (
        <rect
          className="time-series-chart__line-point"
          fill={series.color}
          height="11"
          key={`${series.id}-${index}`}
          width="11"
          x={point.x - 5.5}
          y={point.y - 5.5}
        />
      ))}
    </g>
  );
}

type ActiveCircleProps = {
  className: string;
  color: string;
  point?: {
    x: number;
    y: number;
  };
};

function ActiveCircle({ className, color, point }: ActiveCircleProps) {
  if (!point) {
    return null;
  }

  return (
    <g className={className}>
      <circle cx={point.x} cy={point.y} fill={color} r="17" />
      <circle cx={point.x} cy={point.y} r="4" />
    </g>
  );
}

type TooltipProps = {
  activeIndex: number;
  labels: string[];
  series: ChartSeries[];
};

function Tooltip({ activeIndex, labels, series }: TooltipProps) {
  return (
    <div className="time-series-chart__tooltip">
      <div className="time-series-chart__tooltip-date">
        {labels[activeIndex]}
      </div>
      {series.map((item) => (
        <div className="time-series-chart__tooltip-row" key={item.id}>
          <span
            className="time-series-chart__tooltip-dot"
            style={{ backgroundColor: item.color }}
          />
          <span className="time-series-chart__tooltip-label">
            {item.label}:{" "}
          </span>
          <strong>
            {formatSeriesValue(item.values[activeIndex] ?? 0, item)}
          </strong>
        </div>
      ))}
    </div>
  );
}

function formatSeriesValue(value: number, series: ChartSeries): string {
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(2);
  return `${series.valuePrefix ?? ""}${formatted}${series.valueSuffix ?? ""}`;
}

function getTooltipPosition(x: number, width: number, height: number) {
  const tooltipWidth = 334;
  const left =
    x + tooltipWidth > width - 8 ? x - tooltipWidth - 70 : x + 18;

  return {
    left: (Math.max(12, left) / width) * 100,
    top: (Math.max(18, height * 0.156) / height) * 100,
  };
}
