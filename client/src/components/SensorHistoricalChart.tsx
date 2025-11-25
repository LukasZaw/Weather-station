import React, { useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import "chartjs-adapter-date-fns";
import zoomPlugin from "chartjs-plugin-zoom";
import { pl } from "date-fns/locale";
Chart.register(zoomPlugin);

interface Props {
  title: string;
  series: { t: string; v: number }[];
  color?: string;
  loading?: boolean;
  error?: string | null;
  onResetZoom?: () => void;
  meta?: React.ReactNode;
  rangeFrom: Date;
  rangeTo: Date;
}

type TimePoint = { x: Date; y: number };

export default function SensorHistoricalChart({
  title,
  series,
  color = "rgb(55 190 250)",
  loading,
  error,
  onResetZoom,
  meta,
  rangeFrom,
  rangeTo,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart<"line", TimePoint[], unknown> | null>(null);

  function toPoint(p: { t: string; v: number }): TimePoint {
    // format "YYYY-MM-DD HH:mm:ss"
    return { x: new Date(p.t.replace(" ", "T")), y: p.v };
  }

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;

    const minDomain = rangeFrom.getTime();
    const maxDomain = rangeTo.getTime();

    if (chartRef.current) {
      chartRef.current.data.datasets[0].data = series.map(toPoint);
      chartRef.current.update();
      return;
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, el.height);
    gradient.addColorStop(
      0,
      color.replace("rgb", "rgba").replace(")", ",0.45)")
    );
    gradient.addColorStop(1, color.replace("rgb", "rgba").replace(")", ",0)"));

    chartRef.current = new Chart<"line", TimePoint[], unknown>(ctx, {
      type: "line",
      data: {
        datasets: [
          {
            label: title,
            data: series.map(toPoint),
            borderColor: color,
            backgroundColor: gradient,
            fill: { target: "origin" },
            pointRadius: 0,
            tension: 0.2,
            spanGaps: true,
          },
        ],
      },
      options: {
        parsing: false,
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: "nearest", intersect: false },
        scales: {
          x: {
            type: "time",

            adapters: { date: { locale: pl } },
            time: {
              tooltipFormat: "d MMM yyyy, HH:mm",
              displayFormats: {
                minute: "H:mm",
                hour: "H:mm",
                day: "d MMM",
                month: "LLL yyyy",
              },
            },
            grid: { display: false },
            ticks: { maxRotation: 0 },
            min: minDomain,
            max: maxDomain,
            bounds: "ticks",
          },
          y: {
            grid: { color: "rgba(255,255,255,0.05)" },
            ticks: { precision: 2 },
          },
        },
        plugins: {
          legend: { display: false },
          zoom: {
            limits: { x: { minRange: 600_000 } },
            pan: { enabled: true, mode: "x" },
            zoom: {
              wheel: { enabled: true },
              pinch: { enabled: true },
              mode: "x",
            },
          },
          tooltip: {
            callbacks: {
              label(ctx) {
                return `${ctx.parsed.y}`;
              },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [series, color, title]);

  return (
    <div className="flex flex-col rounded-xl bg-zinc-800/80 backdrop-blur border border-white/5 p-3 shadow">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-md font-semibold text-gray-200">{title}</h3>
        <div className="flex items-center gap-2">
          {meta}
          <button
            onClick={() => {
              chartRef.current?.resetZoom();
              onResetZoom?.();
            }}
            className="text-[10px] px-2 py-0.5 rounded bg-zinc-700 hover:bg-zinc-600"
          >
            Reset
          </button>
        </div>
      </div>
      <div className="relative h-40 sm:h-56">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-400">
            Ładowanie…
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-rose-400">
            {error}
          </div>
        )}
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>
    </div>
  );
}
