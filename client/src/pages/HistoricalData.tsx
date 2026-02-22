import { useState, useRef, useCallback, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import LastDataIndicator from "../components/LastDataIndicator";
import SensorHistoricalChart from "../components/SensorHistoricalChart";
import { useSensorSeries } from "../hooks/useSensorSeries";
import Seo from "../components/Seo";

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
      <Seo
        title="Dane historyczne pogody Częstochowa"
        description="Wykresy danych historycznych ze stacji pogodowej w Częstochowie: temperatura, wilgotność, ciśnienie, wiatr, światło i opady w wybranym zakresie czasu."
        canonicalPath="/historical"
      />
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />
      <div
        className="mx-auto max-w-6xl px-3 md:px-6 lg:px-8 py-2 md:py-3"
        aria-hidden={sidebarOpen ? true : undefined}
      >
        <Header
          title="Dane historyczne pogody - Częstochowa"
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          buttonRef={hamburgerRef}
          right={<LastDataIndicator />}
        />

        <div className="mb-4 text-sm text-zinc-300 space-y-1">
          <p>
            W tym widoku zobaczysz dane historyczne pogody dla Częstochowy -
            temperaturę, wilgotność, ciśnienie, wiatr, światło i opady w
            wybranym przedziale czasu.
          </p>
          <p>
            Wykresy pomagają porównywać dni między sobą, analizować okresy
            upałów, opadów czy silnego wiatru oraz lepiej planować aktywności w
            oparciu o rzeczywiste dane pogodowe.
          </p>
        </div>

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
      </div>
    </div>
  );
}
