import { useEffect, useCallback, useState, useRef } from "react";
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
import Seo from "../components/Seo";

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
      <Seo
        title="Stacja pogodowa Częstochowa"
        description="Aktualne pomiary ze stacji pogodowej z Częstochowy: temperatura, wilgotność, ciśnienie, wiatr, opady, nasłonecznienie oraz podsumowania godzinowe i dzienne."
        canonicalPath="/"
      />
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />
      <div
        className="mx-auto max-w-6xl px-3 md:px-6 lg:px-8 py-2 md:py-3"
        aria-hidden={sidebarOpen ? true : undefined}
      >
        {/* Header */}
        <Header
          title="Pogoda Częstochowa - stacja pogodowa"
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          buttonRef={hamburgerRef}
          right={<LastDataIndicator />}
        />

        <div className="mb-4 text-sm text-zinc-300 space-y-1">
          <p>
            Pogoda Częstochowa na żywo - ta stacja pogodowa mierzy temperaturę,
            wilgotność, ciśnienie, prędkość wiatru, opady deszczu i
            nasłonecznienie w czasie rzeczywistym.
          </p>
          <p>
            Serwis jest przeznaczony dla mieszkańców Częstochowy, pasjonatów
            meteo oraz osób, które potrzebują aktualnych danych pogodowych do
            codziennego planowania.
          </p>
        </div>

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
      </div>
    </div>
  );
}
