import { useEffect, useCallback, useState, useRef } from "react";
import { useDeviceStatus } from "../hooks/useDeviceStatus";
import { useSystemStatus } from "../hooks/useSystemStatus";
import Sidebar from "../components/Sidebar";
import LastDataIndicator from "../components/LastDataIndicator";

function Badge({ ok }: { ok: boolean }) {
  return (
    <span
      className={
        "px-2 py-0.5 rounded text-[11px] font-medium " +
        (ok
          ? "bg-emerald-600/50 text-emerald-200"
          : "bg-rose-600/50 text-rose-200")
      }
    >
      {ok ? "OK" : "STALE"}
    </span>
  );
}

function InfoTooltip({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <span className="relative inline-flex items-center group">
      {children}
      <span
        className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-zinc-600 text-xs font-bold text-white cursor-help select-none"
        aria-label={`Informacja: ${label}`}
      >
        ?
      </span>
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity absolute left-5 bottom-full mt-1 w-52 z-40 bg-zinc-800 text-xs leading-snug p-2 rounded-md shadow border border-zinc-700"
      >
        {label}
      </span>
    </span>
  );
}

export default function UptimePage() {
  const { data: dev, loading: lDev, error: eDev } = useDeviceStatus(60_000);
  const { data: sys, loading: lSys, error: eSys } = useSystemStatus(30_000);

  // Sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const toggleSidebar = useCallback(() => setSidebarOpen((o) => !o), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeSidebar();
    }
    if (sidebarOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen, closeSidebar]);
  useEffect(() => {
    if (!sidebarOpen) setTimeout(() => hamburgerRef.current?.focus(), 0);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen w-full bg-zinc-900 text-gray-100">
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />

      <div
        className="mx-auto max-w-6xl px-3 md:px-6 lg:px-8 py-2 md:py-3"
        aria-hidden={sidebarOpen ? true : undefined}
      >
        {/* Header jak w Dashboard */}
        <header className="w-full flex justify-between items-center p-4 bg-zinc-800 rounded-2xl shadow-lg mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              aria-label={sidebarOpen ? "Zamknij menu" : "Otwórz menu"}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-zinc-700/60 hover:bg-zinc-700 transition-colors"
              ref={hamburgerRef}
            >
              <span className="sr-only">Menu</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-6 h-6 text-gray-200"
              >
                {sidebarOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <>
                    <path d="M3 6h18" />
                    <path d="M3 12h18" />
                    <path d="M3 18h18" />
                  </>
                )}
              </svg>
            </button>
            <h1 className="text-xl font-semibold">Uptime i status czujników</h1>
          </div>
          <div className="flex flex-col items-end gap-1">
            <LastDataIndicator />
          </div>
        </header>

        {/* Treść strony */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 ">
          {/* Karty: Urządzenie + Metadane */}
          <section className="rounded-xl p-5 shadow-xl bg-zinc-800 border border-white/5 backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Urządzenie</h2>
            </div>
            {lDev ? (
              <p className="text-xs opacity-70">Ładowanie…</p>
            ) : eDev ? (
              <p className="text-xs text-rose-400">{eDev}</p>
            ) : dev ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>ID:</span>
                  <span className="font-mono">{dev.device_id || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span
                    className={
                      dev.status === "online"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }
                  >
                    {dev.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Ostatnio widziany:</span>
                  <span>{dev.last_seen ? dev.last_seen : "-"}</span>
                </div>
                <div className="flex justify-between">
                  <InfoTooltip label="Czas pracy urządzenia od ostatniego restartu podany w godzinach.">
                    <span>Uptime (h):</span>
                  </InfoTooltip>
                  <span>
                    {dev.uptime_ms ? (dev.uptime_ms / 3600000).toFixed(1) : "-"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <InfoTooltip label="Siła sygnału WiFi (Received Signal Strength Indicator). Wartość bliższa 0 oznacza lepszy sygnał.">
                    <span>WiFi RSSI:</span>
                  </InfoTooltip>
                  <span>{dev.wifi_rssi ?? "-"}</span>
                </div>
                <div className="flex justify-between">
                  <InfoTooltip label="Dostępna pamięć RAM na urządzeniu w bajtach - im więcej, tym stabilniejsza praca oraz brak wycieków pamięci.">
                    <span>Free heap:</span>
                  </InfoTooltip>
                  <span>{dev.free_heap ?? "-"}</span>
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-xl p-5 shadow-xl bg-zinc-800 border border-white/5 backdrop-blur">
            <h2 className="text-sm font-semibold mb-3">Metadane</h2>
            {lSys ? (
              <p className="text-xs opacity-70">Ładowanie…</p>
            ) : eSys ? (
              <p className="text-xs text-rose-400">{eSys}</p>
            ) : sys ? (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Wygenerowano:</span>
                  <span>{sys.generated_at}</span>
                </div>
                <div className="flex justify-between">
                  <span>Auto odświeżanie:</span>
                  <span>30s</span>
                </div>
              </div>
            ) : null}
          </section>

          {/* Tabela czujników */}
          <section className="lg:col-span-2 rounded-xl shadow-xl h-80 flex flex-col bg-zinc-800 border border-white/5 backdrop-blur">
            <div className="px-5 py-3 border-b border-zinc-700/50 flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Czujniki (ostatni odczyt)
              </h2>
            </div>
            <div className="flex-1 overflow-auto">
              {lSys ? (
                <p className="p-5 text-xs opacity-70">Ładowanie…</p>
              ) : eSys ? (
                <p className="p-5 text-xs text-rose-400">{eSys}</p>
              ) : sys ? (
                <table className="min-w-[680px] w-full text-xs">
                  <thead className="sticky top-0 bg-zinc-900/50 backdrop-blur-sm text-zinc-300 uppercase tracking-wide">
                    <tr>
                      <th className="text-left px-4 py-2">Czujnik</th>
                      <th className="text-right px-4 py-2">Wartości</th>
                      <th className="text-right px-4 py-2">Timestamp</th>
                      <th className="text-right px-4 py-2">Wiek (min)</th>
                      <th className="text-right px-4 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {[
                      {
                        name: "BME280",
                        row: sys.bme280,
                        values: sys.bme280
                          ? `${sys.bme280.temperature.toFixed(
                              1
                            )}°C / ${sys.bme280.humidity.toFixed(
                              0
                            )}% / ${sys.bme280.pressure.toFixed(0)} hPa`
                          : "-",
                      },
                      {
                        name: "Anemometr",
                        row: sys.anemometer,
                        values: sys.anemometer
                          ? `${sys.anemometer.wind_speed.toFixed(2)} m/s`
                          : "-",
                      },
                      {
                        name: "BH1750",
                        row: sys.bh1750,
                        values: sys.bh1750
                          ? `${sys.bh1750.light_level.toFixed(0)} lx`
                          : "-",
                      },
                      {
                        name: "YL83 (deszcz)",
                        row: sys.yl83,
                        values:
                          sys.yl83 && sys.yl83.is_raining != null
                            ? sys.yl83.is_raining
                              ? "Deszcz"
                              : "Brak"
                            : "-",
                      },
                    ].map((r) => {
                      const age = r.row?.ageMinutes;
                      const ok = age != null && age <= 10;
                      return (
                        <tr key={r.name} className="hover:bg-white/5">
                          <td className="px-4 py-2 font-medium">{r.name}</td>
                          <td className="px-4 py-2 text-right">{r.values}</td>
                          <td className="px-4 py-2 text-right">
                            {r.row?.timestamp || "-"}
                          </td>
                          <td className="px-4 py-2 text-right">
                            {age != null ? age : "-"}
                          </td>
                          <td className="px-4 py-2 text-right">
                            <Badge ok={ok} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
