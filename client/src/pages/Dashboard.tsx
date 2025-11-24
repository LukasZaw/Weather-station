import { useEffect, useCallback, useState, useRef } from "react";
import WeatherOverview from "../components/WeatherOverview";
import TemperatureCard from "../components/TemperatureCard";
import HumidityCard from "../components/HumidityCard";
import Sidebar from "../components/Sidebar";
import DailySummaryTable from "../components/DailySummaryTable";
import HourlySummaryTable from "../components/HourlySummaryTable";
import LastDataIndicator from "../components/LastDataIndicator";
import Header from "../components/Header";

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
          <div className="bg-zinc-800 rounded-xl p-5 shadow-xl min-h-64">
            Box 5
          </div>
          <div className="bg-zinc-800 rounded-xl p-5 shadow-xl min-h-64">
            Box 6
          </div>
        </div>
      </div>
    </div>
  );
}
