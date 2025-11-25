import { useMemo } from "react";
import SunCalc from "suncalc";
import { useBH1750 } from "../hooks/useBH1750";

// Localization for Częstochowa, Poland
const LAT = 50.82;
const LON = 19.11;
// Maximum sunlight brightness in lux
const MAX_LUX = 42_000;

function MoonIcon(props: React.SVGProps<SVGSVGElement>) {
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
      <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z" />
    </svg>
  );
}

function SunIcon(props: React.SVGProps<SVGSVGElement>) {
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
      <path d="M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
      <path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" />
    </svg>
  );
}

function SunsetIcon(props: React.SVGProps<SVGSVGElement>) {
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
      <path d="M3 13h1" />
      <path d="M20 13h1" />
      <path d="M5.6 6.6l.7 .7" />
      <path d="M18.4 6.6l-.7 .7" />
      <path d="M8 13a4 4 0 1 1 8 0" />
      <path d="M3 17h18" />
      <path d="M7 20h5" />
      <path d="M16 20h1" />
      <path d="M12 5v-1" />
    </svg>
  );
}

function formatTime(d: Date | null): string {
  if (!d) return "--:--";
  return d.toLocaleTimeString("pl-PL", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  });
}

export default function SunPositionCard() {
  const { data, loading, error } = useBH1750(60_000);
  const now = new Date();

  const calc = useMemo(() => {
    const times = SunCalc.getTimes(now, LAT, LON);
    const pos = SunCalc.getPosition(now, LAT, LON); // altitude (rad), azimuth (rad)
    const altitudeDeg = pos.altitude * (180 / Math.PI);
    const azimuthDeg = (pos.azimuth * 180) / Math.PI;
    const daylight = altitudeDeg > 0;

    // Use reading from BH1750 and fixed maximum
    const measuredLux = data?.light_level ?? null;
    const rel =
      measuredLux !== null && MAX_LUX > 0
        ? Math.min(1, measuredLux / MAX_LUX)
        : null;

    // Phase determination
    const HORIZON_DEG = 7;
    let phase: string;
    if (!daylight) phase = "Noc";
    else if (altitudeDeg <= HORIZON_DEG) phase = "Świt/Zmierzch";
    else if (altitudeDeg > 45) phase = "Południe";
    else if (altitudeDeg < 15) phase = "Poranek";
    else if (altitudeDeg < 30) phase = "Przedpołudnie";
    else if (altitudeDeg < 45) phase = "Popołudnie";
    else phase = "Dzień";

    return {
      sunrise: times.sunrise,
      sunset: times.sunset,
      altitudeDeg,
      azimuthDeg,
      phase,
      measuredLux,
      rel,
    };
  }, [now, data]);

  return (
    <section className="bg-zinc-800 rounded-xl p-5 shadow-xl flex flex-col min-h-64">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-200">
          Położenie słońca
        </h3>
      </div>

      {loading ? (
        <div className="h-24 rounded bg-zinc-700 animate-pulse" />
      ) : error ? (
        <span className="text-red-400 text-sm">Błąd: {error}</span>
      ) : (
        <>
          <div className="flex items-center gap-4 mb-4">
            <div className="shrink-0 text-gray-200">
              {calc.altitudeDeg <= 0 ? (
                <MoonIcon className="w-12 h-12" />
              ) : calc.altitudeDeg <= 6 ? (
                <SunsetIcon className="w-12 h-12" />
              ) : (
                <SunIcon className="w-12 h-12" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-medium text-gray-100">
                {calc.phase}
              </span>
              <span className="text-xs text-gray-400">
                Wysokość: {calc.altitudeDeg.toFixed(1)}°
              </span>
              <span className="text-xs text-gray-400">
                Azymut: {calc.azimuthDeg.toFixed(0)}°
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex flex-col gap-1">
              <span className="text-gray-400">Wschód</span>
              <span className="text-gray-100">
                {formatTime(calc.sunrise ?? null)}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-400">Zachód</span>
              <span className="text-gray-100">
                {formatTime(calc.sunset ?? null)}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-400">Lux</span>
              <span className="text-gray-100">
                {calc.measuredLux !== null
                  ? `${Math.round(calc.measuredLux)} lx`
                  : "--"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-400">Intensywność (%)</span>
              <span className="text-gray-100">
                {calc.rel !== null ? `${Math.round(calc.rel * 100)}%` : "--"}
              </span>
            </div>
          </div>

          {/* Pasek względnej jasności */}
          <div className="mt-4">
            <div className="h-2 w-full bg-zinc-700 rounded overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all"
                style={{ width: `${(calc.rel ?? 0) * 100}%` }}
              />
            </div>
            <p className="mt-1 text-[10px] text-gray-400">
              Aktualna jasność słońca względem maksimum {MAX_LUX} lx.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
