import React, { useEffect, useMemo, useRef } from "react";
import { useBME280Stats } from "../hooks/useBME280Stats";
import { useBME280Series } from "../hooks/useBME280Series";
import Chart from "chart.js/auto";

function ThermometerIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      {...props}
    >
      <path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z" />
      <path d="M10 11h4" />
    </svg>
  );
}

function Stat({
  label,
  value,
  time,
  variant,
}: {
  label: string;
  value: number | null;
  time: string | null;
  variant?: "min" | "max";
}) {
  const color =
    variant === "min"
      ? "text-sky-400"
      : variant === "max"
      ? "text-rose-400"
      : "text-gray-100";
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-xs text-gray-400">{label}</span>
      {value === null ? (
        <span className="text-gray-400">-- °C</span>
      ) : (
        <>
          <span className={`text-lg font-semibold ${color}`}>
            {value.toFixed(1)}°C
          </span>
          <span className="text-xs text-gray-400">{time ? `${time}` : ""}</span>
        </>
      )}
    </div>
  );
}

export default function TemperatureCard() {
  const hours = 24;
  const { data, loading, error } = useBME280Stats("temperature", hours, 30_000);
  const series = useBME280Series("temperature", hours, 15, 60_000);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  const { labels, values } = useMemo(() => {
    const pts = series.data?.data ?? [];
    return {
      labels: pts.map((p) => p.t ?? ""),
      values: pts.map((p) => p.v),
    };
  }, [series.data]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "rgba(244, 63, 94, 0.35)");
    gradient.addColorStop(1, "rgba(244, 63, 94, 0)");

    if (chartRef.current) {
      chartRef.current.data.labels = labels as any;
      chartRef.current.data.datasets[0].data = values as any;
      (chartRef.current.data.datasets[0] as any).backgroundColor = gradient;
      chartRef.current.update();
      return;
    }

    chartRef.current = new Chart(ctx, {
      type: "line",
      data: {
        labels: labels as any,
        datasets: [
          {
            data: values as any,
            borderColor: "rgb(244, 63, 94)",
            backgroundColor: gradient,
            fill: { target: "start" },
            tension: 0.35,
            pointRadius: 0,
            borderWidth: 2.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true },
        },
        scales: {
          x: { display: false, grid: { display: false } },
          y: {
            display: false,
            grid: { display: false },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [labels, values]);
  const current = data?.current.value ?? null;
  const w = data?.windowHours ?? 24;
  return (
    <section
      className="bg-zinc-800 rounded-xl shadow-xl flex flex-col min-h-48"
      aria-live="polite"
    >
      <div className="pt-3 px-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <ThermometerIcon className="w-5 h-5 text-gray-300" />
            <h3 className="text-sm font-medium text-gray-200">Temperatura</h3>
            {/* Text to the right */}
            <span className="text-[10px] sm:text-xs text-gray-500">
              ostatnie {w}h
            </span>
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-2">
          {loading ? (
            <div className="h-8 w-24 rounded-md bg-zinc-700 animate-pulse" />
          ) : error ? (
            <span className="text-red-500 text-sm">{error}</span>
          ) : current !== null ? (
            <>
              <span className="text-2xl sm:text-3xl font-semibold leading-none">
                {current.toFixed(2)}
              </span>
              <span className="text-lg sm:text-xl text-gray-300">°C</span>
            </>
          ) : (
            <span className="text-gray-400">Brak danych</span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Stat
            label="Min"
            value={data?.min.value ?? null}
            time={data?.min.time ?? null}
            variant="min"
          />
          <Stat
            label="Max"
            value={data?.max.value ?? null}
            time={data?.max.time ?? null}
            variant="max"
          />
        </div>
      </div>

      <div className="mt-auto">
        <div className="h-16 sm:h-20 md:h-24 w-full rounded-lg overflow-hidden">
          <canvas ref={canvasRef} className="h-full w-full block" />
        </div>
      </div>
    </section>
  );
}
