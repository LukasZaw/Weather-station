import type React from "react";
import { useBME280 } from "../hooks/useBME280";
import { useAnemometer } from "../hooks/useAnemometer";
import { useBH1750 } from "../hooks/useBH1750";

function CloudFogIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M7 17h8a4 4 0 0 0 0-8 6 6 0 0 0-11.31 2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3 19h14M5 21h10" strokeLinecap="round" />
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
      {...props}
    >
      <path
        d="M12 2s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
      {...props}
    >
      <path d="M4 13a8 8 0 1 1 16 0" />
      <path d="M12 13l4-4" strokeLinecap="round" />
    </svg>
  );
}

function WindIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      {...props}
    >
      <path
        xmlns="http://www.w3.org/2000/svg"
        d="M15.7639 7C16.3132 6.38625 17.1115 6 18 6C19.6569 6 21 7.34315 21 9C21 10.6569 19.6569 12 18 12H3M8.50926 4.66667C8.87548 4.2575 9.40767 4 10 4C11.1046 4 12 4.89543 12 6C12 7.10457 11.1046 8 10 8H3M11.5093 19.3333C11.8755 19.7425 12.4077 20 13 20C14.1046 20 15 19.1046 15 18C15 16.8954 14.1046 16 13 16H3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />{" "}
    </svg>
  );
}

function SunTempIcon(props: React.SVGProps<SVGSVGElement>) {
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
      <path d="M13 16a4 4 0 1 0 0 -8a4.07 4.07 0 0 0 -1 .124" />
      <path d="M13 3v1" />
      <path d="M21 12h1" />
      <path d="M13 20v1" />
      <path d="M19.4 5.6l-.7 .7" />
      <path d="M18.7 17.7l.7 .7" />
    </svg>
  );
}

function LightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
      <path d="M12 5l0 -2" />
      <path d="M17 7l1.4 -1.4" />
      <path d="M19 12l2 0" />
      <path d="M17 17l1.4 1.4" />
      <path d="M12 19l0 2" />
      <path d="M7 17l-1.4 1.4" />
      <path d="M6 12l-2 0" />
      <path d="M7 7l-1.4 -1.4" />
    </svg>
  );
}

function Badge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl bg-zinc-700/60 px-3 py-1.5 text-sm">
      <span className="text-gray-300">{icon}</span>
      <span className="text-gray-100">{label}</span>
    </div>
  );
}

export default function WeatherOverview() {
  const { data, loading, error, reload } = useBME280(30_000);
  const {
    data: wind,
    loading: windLoading,
    error: windError,
  } = useAnemometer(30_000);
  const {
    data: light,
    loading: lightLoading,
    error: lightError,
  } = useBH1750(30_000);

  const temperature = data?.temperature ?? null; // °C
  const humidity = data?.humidity ?? null; // %
  const pressure = data?.pressure ?? null; // hPa

  const time = data?.timestamp ?? null;
  const windSpeed = wind?.wind_speed ?? null; // m/s
  const lightLux = light?.light_level ?? null; // lux

  return (
    <section
      aria-live="polite"
      className="bg-zinc-800 rounded-xl p-5 shadow-xl min-h-48"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <SunTempIcon className="w-10 h-10" />
          <span className="text-gray-300">Pogoda w Częstochowie</span>
          <span className="text-xs text-gray-400">UTC +1</span>
        </div>
        <button
          onClick={reload}
          className="text-xs px-2 py-1 rounded-md bg-zinc-700/60 hover:bg-gray-700 text-gray-200"
        >
          Odśwież
        </button>
      </div>

      {/* Main row */}
      <div className="flex items-center gap-4">
        <div className="shrink-0 text-gray-200">
          <CloudFogIcon className="w-12 h-12" />
        </div>

        <div className="flex items-baseline gap-2">
          {loading ? (
            <div className="h-10 w-24 rounded-md bg-zinc-700 animate-pulse" />
          ) : error ? (
            <span className="text-red-400 text-sm">{error}</span>
          ) : temperature !== null ? (
            <>
              <span className="text-5xl font-semibold leading-none">
                {temperature.toFixed(1)}
              </span>
              <span className="text-2xl text-gray-300">°C</span>
            </>
          ) : (
            <span className="text-gray-400">Brak danych</span>
          )}
        </div>
      </div>

      {/* Badges row */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Badge
          icon={<DropletIcon className="w-4 h-4" />}
          label={
            loading
              ? "-- %"
              : humidity !== null
              ? `${humidity.toFixed(0)} %`
              : "-- %"
          }
        />
        <Badge
          icon={<GaugeIcon className="w-4 h-4" />}
          label={
            loading
              ? "-- hPa"
              : pressure !== null
              ? `${pressure.toFixed(0)} hPa`
              : "-- hPa"
          }
        />
        <Badge
          icon={<WindIcon className="w-4 h-4" />}
          label={
            windLoading
              ? "-- m/s"
              : windError
              ? "błąd"
              : windSpeed !== null
              ? `${windSpeed.toFixed(2)} m/s`
              : "-- m/s"
          }
        />
        <Badge
          icon={<LightIcon className="w-4 h-4" />}
          label={
            lightLoading
              ? "-- lx"
              : lightError
              ? "błąd"
              : lightLux !== null
              ? `${Math.max(0, lightLux).toFixed(0)} lx`
              : "-- lx"
          }
        />
      </div>

      {/* Footer */}
      <div className="mt-3 text-xs text-gray-400">
        {time ? (
          <span>Aktualizacja: {time}</span>
        ) : (
          <span>Oczekiwanie na dane…</span>
        )}
      </div>
    </section>
  );
}
