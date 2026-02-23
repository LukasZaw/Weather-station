import { useState, useRef, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import LastDataIndicator from "../components/LastDataIndicator";
import SensorHistoricalChart from "../components/SensorHistoricalChart";
import { useSensorSeries } from "../hooks/useSensorSeries";

const RANGE_PRESETS = [
  { label: "12h", hours: 12 },
  { label: "24h", hours: 24 },
  { label: "7d", hours: 24 * 7 },
  { label: "30d", hours: 24 * 30 },
  { label: "60d", hours: 24 * 60 },
];

function autoBucketMinutes(hours: number): number | null {
  if (hours <= 12) return 2;
  if (hours <= 24) return 5;
  if (hours <= 24 * 7) return 20;
  if (hours <= 24 * 30) return 60;
  return 120;
}

export default function HistoricalDataPage() {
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

  // Time range
  const [hours, setHours] = useState(24);
  const bucket = autoBucketMinutes(hours);

  const to = new Date();
  const from = new Date(to.getTime() - hours * 3600_000);

  const temp = useSensorSeries("bme280", "temperature", from, to, bucket);
  const hum = useSensorSeries("bme280", "humidity", from, to, bucket);
  const pres = useSensorSeries("bme280", "pressure", from, to, bucket);
  const wind = useSensorSeries("anemometer", "wind_speed", from, to, bucket);
  const light = useSensorSeries("bh1750", "light_level", from, to, bucket);
  const rain = useSensorSeries("yl83", "is_raining", from, to, bucket);

  return (
    <div className="min-h-screen w-full bg-zinc-900 text-gray-100">
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />
      <div
        className="mx-auto max-w-6xl px-3 md:px-6 lg:px-8 py-2 md:py-3"
        aria-hidden={sidebarOpen ? true : undefined}
      >
        <Header
          title="Dane historyczne"
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          buttonRef={hamburgerRef}
          right={<LastDataIndicator />}
        />

        {/* Range presets */}
        <div className="mb-4 flex flex-wrap gap-2 items-center">
          <div className="flex gap-1">
            {RANGE_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => setHours(p.hours)}
                className={`px-3 py-1 rounded text-xs ${
                  hours === p.hours
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-700 hover:bg-zinc-600"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="ml-auto text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
            Agregacja: {bucket ? `${bucket} min` : "raw"}
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-2">
          <SensorHistoricalChart
            title="Temperatura"
            series={temp.data?.points ?? []}
            loading={temp.loading}
            error={temp.error}
            color="rgb(250, 65, 95)"
            rangeFrom={from}
            rangeTo={to}
          />
          <SensorHistoricalChart
            title="Wilgotność"
            series={hum.data?.points ?? []}
            loading={hum.loading}
            error={hum.error}
            color="rgb(55, 190, 250)"
            rangeFrom={from}
            rangeTo={to}
          />
          <SensorHistoricalChart
            title="Ciśnienie"
            series={pres.data?.points ?? []}
            loading={pres.loading}
            error={pres.error}
            color="rgb(170, 85, 250)"
            rangeFrom={from}
            rangeTo={to}
          />
          <SensorHistoricalChart
            title="Wiatr"
            series={wind.data?.points ?? []}
            loading={wind.loading}
            error={wind.error}
            color="rgb(235, 180, 10)"
            rangeFrom={from}
            rangeTo={to}
          />
          <SensorHistoricalChart
            title="Światło"
            series={light.data?.points ?? []}
            loading={light.loading}
            error={light.error}
            color="rgb(35, 200, 95)"
            rangeFrom={from}
            rangeTo={to}
          />
          <SensorHistoricalChart
            title="Deszcz (0/1)"
            series={rain.data?.points ?? []}
            loading={rain.loading}
            error={rain.error}
            color="rgb(60, 130, 245)"
            rangeFrom={from}
            rangeTo={to}
          />
        </div>

        <section className="mt-4 bg-zinc-800 rounded-2xl shadow-lg border border-white/5 p-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <h2 className="text-sm font-semibold">O danych historycznych</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Na tej podstronie znajdziesz wykresy z pomiarów z wybranego
                zakresu czasu. Presety (np. 12h, 7d) zmieniają okres, a
                aplikacja automatycznie dobiera agregację, żeby wykresy były
                czytelne.
              </p>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Po bieżące warunki wróć na{" "}
                <Link
                  to="/"
                  className="text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
                >
                  stronę główną
                </Link>
                , a stan urządzenia i świeżość odczytów sprawdzisz w{" "}
                <Link
                  to="/uptime"
                  className="text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
                >
                  uptime i statusie czujników
                </Link>
                .
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold">FAQ</h2>

              <div className="space-y-2 text-sm text-zinc-300">
                <details className="group rounded-xl border border-zinc-700/60 bg-zinc-900/30 px-4 py-3">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 text-zinc-200 font-medium select-none [&::-webkit-details-marker]:hidden">
                    <span>Co oznacza „Agregacja”?</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 text-zinc-400 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </summary>
                  <div className="mt-2 text-zinc-300 leading-relaxed">
                    To „krok czasowy” (np. 5 minut), w którym dane są łączone w
                    jeden punkt. Im dłuższy zakres czasu, tym większa agregacja,
                    żeby wykres nie był przeładowany.
                  </div>
                </details>

                <details className="group rounded-xl border border-zinc-700/60 bg-zinc-900/30 px-4 py-3">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 text-zinc-200 font-medium select-none [&::-webkit-details-marker]:hidden">
                    <span>Dlaczego na wykresie są przerwy?</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 text-zinc-400 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </summary>
                  <div className="mt-2 text-zinc-300 leading-relaxed">
                    Przerwy zwykle oznaczają brak odczytów w danym czasie (np.
                    chwilowy brak łączności lub restart urządzenia).
                  </div>
                </details>

                <details className="group rounded-xl border border-zinc-700/60 bg-zinc-900/30 px-4 py-3">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 text-zinc-200 font-medium select-none [&::-webkit-details-marker]:hidden">
                    <span>Jak interpretować „Deszcz (0/1)”?</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 text-zinc-400 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </summary>
                  <div className="mt-2 text-zinc-300 leading-relaxed">
                    To odczyt binarny: 0 oznacza brak opadów, 1 oznacza wykrycie
                    opadów. Nie jest to suma opadu w milimetrach.
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
