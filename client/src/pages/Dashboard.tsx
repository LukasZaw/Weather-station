import { useEffect, useCallback, useState, useRef } from "react";
import { Link } from "react-router-dom";
import WeatherOverview from "../components/WeatherOverview";
import TemperatureCard from "../components/TemperatureCard";
import HumidityCard from "../components/HumidityCard";
import Sidebar from "../components/Sidebar";
import DailySummaryTable from "../components/DailySummaryTable";
import HourlySummaryTable from "../components/HourlySummaryTable";
import LastDataIndicator from "../components/LastDataIndicator";
import Header from "../components/Header";
import SunPositionCard from "../components/SunPositionCard";
import ComfortMetricsCard from "../components/ComfortMetricsCard";

export default function WeatherDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  const toggleSidebar = useCallback(() => setSidebarOpen((o) => !o), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  // Zamknij po ESC
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeSidebar();
    }
    if (sidebarOpen) {
      window.addEventListener("keydown", onKey);
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen, closeSidebar]);

  // Restore focus to hamburger when sidebar closes
  useEffect(() => {
    if (!sidebarOpen) {
      setTimeout(() => hamburgerRef.current?.focus(), 0);
    }
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen w-full bg-zinc-900 text-gray-100">
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />
      <div
        className="mx-auto max-w-6xl px-3 md:px-6 lg:px-8 py-2 md:py-3"
        aria-hidden={sidebarOpen ? true : undefined}
      >
        {/* Header */}
        <Header
          title="Stacja pogodowa"
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          buttonRef={hamburgerRef}
          right={<LastDataIndicator />}
        />

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Row 1 */}
          <WeatherOverview />

          <div className="grid grid-cols-2 gap-3 h-full">
            <TemperatureCard />
            <HumidityCard />
          </div>

          {/* Row 2 */}
          <DailySummaryTable days={5} />
          <HourlySummaryTable hours={5} />

          {/* Row 3 */}
          <SunPositionCard />
          <ComfortMetricsCard />
        </div>

        <section className="mt-4 bg-zinc-800 rounded-2xl shadow-lg border border-white/5 p-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <h2 className="text-sm font-semibold">O stronie i pomiarach</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Pogoda.tech to prywatna stacja pogodowa z Częstochowy.
                Prezentuje bieżące warunki oraz statystyki z ostatnich godzin i
                dni, m.in. temperaturę, wilgotność, ciśnienie, wiatr, natężenie
                światła i informację o opadach.
              </p>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Jeśli szukasz wykresów i porównania zmian w czasie, przejdź do{" "}
                <Link
                  to="/historical"
                  className="text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
                >
                  danych historycznych
                </Link>
                . Status działania urządzenia oraz świeżość odczytów znajdziesz
                w{" "}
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
                    <span>Jak często aktualizują się dane?</span>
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
                    Zależy od czujnika i warunków łączności. W nagłówku strony
                    widać czas ostatniego odczytu. Najczęściej jest to co jedną
                    minute.
                  </div>
                </details>

                <details className="group rounded-xl border border-zinc-700/60 bg-zinc-900/30 px-4 py-3">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 text-zinc-200 font-medium select-none [&::-webkit-details-marker]:hidden">
                    <span>Skąd biorą się wartości „odczuwalne”?</span>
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
                    Są liczone na podstawie temperatury, wilgotności i wiatru
                    (np. Heat Index, Wind Chill, punkt rosy) i mają charakter
                    orientacyjny.
                  </div>
                </details>

                <details className="group rounded-xl border border-zinc-700/60 bg-zinc-900/30 px-4 py-3">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 text-zinc-200 font-medium select-none [&::-webkit-details-marker]:hidden">
                    <span>Czy dane są oficjalne?</span>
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
                    Nie - to pomiary z prywatnej instalacji. Mogą się różnić od
                    wartości z pobliskich stacji IMGW (inna lokalizacja, osłona
                    czujników, wysokość montażu).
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
