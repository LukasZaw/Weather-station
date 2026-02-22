import { useEffect, useCallback, useState, useRef } from "react";
import { useDeviceStatus } from "../hooks/useDeviceStatus";
import { useSystemStatus } from "../hooks/useSystemStatus";
import Sidebar from "../components/Sidebar";
import LastDataIndicator from "../components/LastDataIndicator";
import Header from "../components/Header";
import Seo from "../components/Seo";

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
  const { data: sys, loading: lSys, error: eSys } = useSystemStatus(60_000);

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
      <Seo
        title="Uptime i status czujników"
        description="Status działania stacji pogodowej i czujników, uptime urządzenia oraz świeżość ostatnich odczytów z sensorów."
        canonicalPath="/uptime"
      />
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />

      <div
        className="mx-auto max-w-6xl px-3 md:px-6 lg:px-8 py-2 md:py-3"
        aria-hidden={sidebarOpen ? true : undefined}
      >
        {/* Header jak w Dashboard */}
        <Header
          title="Uptime i status czujników - pogoda Częstochowa"
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          buttonRef={hamburgerRef}
          right={<LastDataIndicator />}
        />

        <div className="mb-4 text-sm text-zinc-300 space-y-1">
          <p>
            Tutaj monitorujesz, czy stacja pogodowa w Częstochowie oraz
            poszczególne czujniki działają poprawnie i jak świeże są ostatnie
            odczyty.
          </p>
          <p>
            Informacje o uptime, sygnale Wi-Fi i kondycji sensorów pomagają
            wychwycić problemy techniczne zanim zaczną wpływać na jakość
            prezentowanych danych pogodowych.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 ">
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
                  <span>60s</span>
                </div>
                <div className="flex justify-between">
                  <span></span>
                </div>
              </div>
            ) : null}
          </section>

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
                <table className="w-full text-[11px] sm:text-xs">
                  <thead className="sticky top-0 bg-zinc-900/50 backdrop-blur-sm text-zinc-300 uppercase tracking-wide">
                    <tr>
                      <th className="text-left px-3 sm:px-4 py-2">Czujnik</th>
                      <th className="text-right px-3 sm:px-4 py-2">Wartości</th>
                      <th className="text-right px-3 sm:px-4 py-2 hidden sm:table-cell">
                        Timestamp
                      </th>
                      <th className="text-right px-3 sm:px-4 py-2 hidden sm:table-cell">
                        Wiek (min)
                      </th>
                      <th className="text-right px-3 sm:px-4 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {[
                      {
                        name: "BME280",
                        row: sys.bme280,
                        values: sys.bme280
                          ? `${sys.bme280.temperature.toFixed(
                              1,
                            )}°C / ${sys.bme280.humidity.toFixed(
                              0,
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
                          <td className="px-3 sm:px-4 py-2 font-medium">
                            {r.name}
                          </td>
                          <td className="px-3 sm:px-4 py-2 text-right">
                            {r.values}
                            {/* Mobile-only */}
                            <div className="sm:hidden mt-1 text-[10px] text-zinc-400">
                              <span>{r.row?.timestamp || "-"}</span>
                              <span className="mx-1">|</span>
                              <span>{age != null ? `${age} min` : "-"}</span>
                            </div>
                          </td>
                          <td className="px-3 sm:px-4 py-2 text-right hidden sm:table-cell">
                            {r.row?.timestamp || "-"}
                          </td>
                          <td className="px-3 sm:px-4 py-2 text-right hidden sm:table-cell">
                            {age != null ? age : "-"}
                          </td>
                          <td className="px-3 sm:px-4 py-2 text-right">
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
