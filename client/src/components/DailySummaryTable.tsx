import { useMemo } from "react";
import { useDailySummary } from "../hooks/useDailySummary";

export default function DailySummaryTable({ days = 5 }: { days?: number }) {
  const { data, loading, error } = useDailySummary(days);

  const rows = useMemo(() => data ?? [], [data]);

  return (
    <section className="bg-zinc-800 rounded-xl shadow-xl max-h-64 overflow-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold px-5 py-2">
          Podsumowanie ostatnich {days} dni
        </h2>
      </div>

      {error ? (
        <div className="text-sm text-rose-400">{error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className=" w-full text-xs border-separate border-spacing-y-0 border border-zinc-700">
            <thead className="text-gray-200 font-semibold">
              <tr>
                <th className="text-left px-3 py-2">Data</th>
                <th className="text-right px-3 py-2">Temp</th>
                <th className="text-right px-3 py-2">Wilg</th>
                <th className="text-right px-3 py-2">P [hPa]</th>
                <th className="text-right px-3 py-2">Słońce [h]</th>
                <th className="text-right px-3 py-2">Deszcz [h]</th>
                <th className="text-right px-3 py-2">Wiatr [m/s]</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: days }).map((_, i) => (
                    <tr key={`sk-${i}`} className="bg-zinc-700/40">
                      <td className="px-3 py-2">
                        <div className="h-4 w-24 bg-zinc-600/60 rounded animate-pulse" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="h-4 w-14 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="h-4 w-14 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="h-4 w-16 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="h-4 w-12 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="h-4 w-12 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="h-4 w-16 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                    </tr>
                  ))
                : rows.map((r) => (
                    <tr
                      key={r.date}
                      className="bg-zinc-700/30 hover:bg-zinc-700/50 transition-colors  "
                    >
                      <td className="px-2 py-2 font-medium">{r.date}</td>
                      <td className="px-2 py-2 text-right">
                        {r.avg_temperature}
                      </td>
                      <td className="px-2 py-2 text-right">{r.avg_humidity}</td>
                      <td className="px-2 py-2 text-right">{r.avg_pressure}</td>
                      <td className="px-2 py-2 text-right">{r.sun_hours}</td>
                      <td className="px-2 py-2 text-right">{r.rain_hours}</td>
                      <td className="px-2 py-2 text-right">{r.max_wind}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
