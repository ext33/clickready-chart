import { TimeSeriesChart } from "./components/TimeSeriesChart";
import { demoLabels, demoSeries } from "./data/demoSeries";
import "./App.css";

const sideMetrics = ["Tdy", "0%", "$0", "$0", "0", "0", "-"];

export function App() {
  return (
    <main className="demo-page">
      <section className="chart-stage" aria-label="Chart demo">
        <aside className="chart-stage__metrics" aria-hidden="true">
          {sideMetrics.map((metric, index) => (
            <span key={`${metric}-${index}`}>{metric}</span>
          ))}
        </aside>
        <TimeSeriesChart
          className="chart-stage__chart"
          labels={demoLabels}
          series={demoSeries}
        />
        <button className="chart-stage__action" type="button" aria-label="Edit">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15.2 4.8 4 4L9 19H5v-4L15.2 4.8Z" />
            <path d="m13.6 6.4 4 4" />
          </svg>
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3 4.5 6 7.5 9 4.5" />
          </svg>
        </button>
      </section>
    </main>
  );
}
