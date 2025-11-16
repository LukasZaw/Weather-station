import { useEffect, useCallback, useState, useRef } from "react";
import WeatherOverview from "../components/WeatherOverview";
import TemperatureCard from "../components/TemperatureCard";
import Sidebar from "../components/Sidebar";

export default function WeatherDashboard() {
  const now = new Date();
  const headerDate = new Intl.DateTimeFormat("pl-PL", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(now);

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
        className="mx-auto max-w-6xl px-4 md:px-6 lg:px-8 py-4 md:py-6"
        aria-hidden={sidebarOpen ? true : undefined}
      >
        {/* Header */}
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
            <h1 className="text-xl font-semibold">Stacja pogodowa</h1>
          </div>
          <p className="text-sm opacity-80">{headerDate}</p>
        </header>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Row 1 */}
          <WeatherOverview />

          {/* Two smaller cards acting as one large area */}
          <div className="grid grid-cols-2 gap-3 h-full">
            <TemperatureCard />
            <div className="bg-zinc-800 rounded-xl p-4 shadow-xl">
              Wilgotność
            </div>
          </div>

          {/* Row 2 */}
          <div className="bg-zinc-800 rounded-xl p-5 shadow-xl min-h-64">
            Box 3
          </div>
          <div className="bg-zinc-800 rounded-xl p-5 shadow-xl min-h-64">
            Box 4
          </div>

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
