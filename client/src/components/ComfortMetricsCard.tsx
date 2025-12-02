import { useMemo } from "react";
import { useBME280 } from "../hooks/useBME280";
import { useAnemometer } from "../hooks/useAnemometer";
import { useBME280Series } from "../hooks/useBME280Series";

function ThermometerIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M4 13.5a4 4 0 1 0 4 0v-8.5a2 2 0 1 0 -4 0v8.5" />
      <path d="M4 9h4" />
    </svg>
  );
}

function DropletIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546z" />
    </svg>
  );
}

function GaugeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 13a8 8 0 1 1 16 0" />
      <path d="M12 13l4-4" />
    </svg>
  );
}

// Heat Index
function calcHeatIndex(tempC: number, rh: number): number | null {
  if (tempC < 27 || rh < 40) return null;
  const T = tempC * 1.8 + 32; //F
  const RH = rh;
  const HI =
    -42.379 +
    2.04901523 * T +
    10.14333127 * RH -
    0.22475541 * T * RH -
    6.83783e-3 * T * T -
    5.481717e-2 * RH * RH +
    1.22874e-3 * T * T * RH +
    8.5282e-4 * T * RH * RH -
    1.99e-6 * T * T * RH * RH;
  return (HI - 32) / 1.8; //C
}

// Wind Chill
function calcWindChill(tempC: number, windMS: number): number | null {
  if (tempC > 10 || windMS < 0.34) return null; // only <10°C + wind >1.34 m/s
  const T = tempC * 1.8 + 32; //F
  const V = windMS * 2.237; //mph
  const WC =
    35.74 +
    0.6215 * T -
    35.75 * Math.pow(V, 0.16) +
    0.4275 * T * Math.pow(V, 0.16);
  return (WC - 32) / 1.8; //C
}

// Dew Point
function calcDewPoint(tempC: number, rh: number): number {
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * tempC) / (b + tempC) + Math.log(rh / 100);
  return (b * alpha) / (a - alpha);
}

export default function ComfortMetricsCard() {
  const { data: bme, loading: bmeLoading, error: bmeError } = useBME280();
  const { data: wind, loading: windLoading } = useAnemometer();

  // Pressure trend
  const pressureSeries = useBME280Series("pressure", 12, 15);

  const metrics = useMemo(() => {
    const temp = bme?.temperature ?? null;
    const rh = bme?.humidity ?? null;
    const windSpeed = wind?.wind_speed ?? null;

    let feelsLike: number | null = null;
    let feelsLikeLabel = "";

    if (temp !== null && rh !== null) {
      const hi = calcHeatIndex(temp, rh);
      const wc = windSpeed !== null ? calcWindChill(temp, windSpeed) : null;
      if (hi !== null) {
        feelsLike = hi;
        feelsLikeLabel = "Heat Index";
      } else if (wc !== null) {
        feelsLike = wc;
        feelsLikeLabel = "Wind Chill";
      } else {
        feelsLike = temp;
        feelsLikeLabel = "Odczuwalna";
      }
    }

    const dewPoint =
      temp !== null && rh !== null ? calcDewPoint(temp, rh) : null;

    // Pressure trend
    let pressureTrend: number | null = null;
    const pts = pressureSeries.data?.data ?? [];
    if (pts.length >= 2) {
      const first = pts[0];
      const last = pts[pts.length - 1];
      if (first?.v != null && last?.v != null) {
        pressureTrend = last.v - first.v; // hPa
      }
    }

    return { feelsLike, feelsLikeLabel, dewPoint, pressureTrend };
  }, [bme, wind, pressureSeries.data]);

  const loading = bmeLoading || windLoading || pressureSeries.loading;
  const error = bmeError || pressureSeries.error;

  return (
    <section className="bg-zinc-800 rounded-xl p-5 shadow-xl flex flex-col min-h-64">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-200">
          Komfort & trendy
        </h3>
      </div>

      {loading ? (
        <div className="space-y-3">
          <div className="h-16 rounded bg-zinc-700 animate-pulse" />
          <div className="h-16 rounded bg-zinc-700 animate-pulse" />
          <div className="h-16 rounded bg-zinc-700 animate-pulse" />
        </div>
      ) : error ? (
        <span className="text-red-400 text-sm">Błąd: {error}</span>
      ) : (
        <div className="space-y-4">
          {/* Feels Like + Dew Point */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 p-3 bg-zinc-700/20 rounded-lg">
              <ThermometerIcon className="w-6 h-6 text-gray-200 shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-gray-400">
                  {metrics.feelsLikeLabel}
                </p>
                <p className="text-lg font-semibold text-gray-100">
                  {metrics.feelsLike !== null
                    ? `${metrics.feelsLike.toFixed(1)} °C`
                    : "-- °C"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 bg-zinc-700/20 rounded-lg">
              <DropletIcon className="w-6 h-6 text-gray-200 shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-gray-400">Punkt rosy</p>
                <p className="text-lg font-semibold text-gray-100">
                  {metrics.dewPoint !== null
                    ? `${metrics.dewPoint.toFixed(1)} °C`
                    : "-- °C"}
                </p>
              </div>
            </div>
          </div>

          {/* Pressure Trend */}
          <div className="flex items-center gap-3 p-3 bg-zinc-700/20 rounded-lg">
            <GaugeIcon className="w-8 h-8 text-gray-200 shrink-0" />
            <div className="flex-1">
              <p className="text-xs text-gray-400">Zmiana ciśnienia (12h)</p>
              <p className="text-lg font-semibold text-gray-100">
                {metrics.pressureTrend !== null ? (
                  <>
                    {metrics.pressureTrend >= 0 ? "+" : ""}
                    {metrics.pressureTrend.toFixed(2)} hPa
                  </>
                ) : (
                  "-- hPa/h"
                )}
              </p>
              {metrics.pressureTrend !== null && (
                <p className="text-[11px] text-gray-400 mt-1">
                  {metrics.pressureTrend < -1.5
                    ? "Pogorszenie pogody"
                    : metrics.pressureTrend > 1.5
                    ? "Poprawa pogody"
                    : "Brak zmian pogody"}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
