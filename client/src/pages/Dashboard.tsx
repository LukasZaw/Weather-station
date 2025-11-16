import React from "react";
import WeatherOverview from "../components/WeatherOverview";

export default function WeatherDashboard() {
  const now = new Date();
  const headerDate = new Intl.DateTimeFormat("pl-PL", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(now);

  return (
    <div className="min-h-screen w-full bg-gray-900 text-gray-100">
      <div className="mx-auto max-w-6xl px-4 md:px-6 lg:px-8 py-4 md:py-6">
        {/* Header */}
        <header className="w-full flex justify-between items-center p-4 bg-gray-800 rounded-2xl shadow-lg mb-4">
          <h1 className="text-xl font-semibold">Stacja pogodowa</h1>
          <p className="text-sm opacity-80">{headerDate}</p>
        </header>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {/* Row 1 */}
          <WeatherOverview />

          <div className="bg-gray-800 rounded-xl p-5 shadow-xl min-h-48">
            Box 2
          </div>

          {/* Row 2 */}
          <div className="bg-gray-800 rounded-xl p-5 shadow-xl min-h-64">
            Box 3
          </div>
          <div className="bg-gray-800 rounded-xl p-5 shadow-xl min-h-64">
            Box 4
          </div>

          {/* Row 3 */}
          <div className="bg-gray-800 rounded-xl p-5 shadow-xl min-h-64">
            Box 5
          </div>
          <div className="bg-gray-800 rounded-xl p-5 shadow-xl min-h-64">
            Box 6
          </div>
        </div>
      </div>
    </div>
  );
}
