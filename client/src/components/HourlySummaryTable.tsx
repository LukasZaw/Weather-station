import { useMemo } from "react";
import { useHourlySummary } from "../hooks/useHourlySummary";

export default function HourlySummaryTable({ hours = 5 }: { hours?: number }) {
  const { data, loading, error, reload } = useHourlySummary(hours);
  const rows = useMemo(() => data ?? [], [data]);

  function formatHour(h: string) {
    // "YYYY-MM-DD HH:00" -> "HH:00"
    const parts = h.split(" ");
    return parts[1] ?? h;
  }

  return (
    <section className="bg-zinc-800/90 rounded-xl shadow-xl h-64 flex flex-col">
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-2 border-b border-zinc-700/50 bg-zinc-800/95 backdrop-blur-sm">
        <h2 className="text-sm sm:text-base font-semibold">
          Podsumowanie ostatnich {hours} godzin
        </h2>
        <button
          onClick={reload}
          className="text-[11px] px-2 py-1 rounded-md bg-zinc-700/60 hover:bg-zinc-700 transition"
        >
          Odśwież
        </button>
      </div>

      {error ? (
        <div className="p-4 text-sm text-rose-400">{error}</div>
      ) : (
        <div className="flex-1 overflow-x-auto">
          <div className="min-w-[720px] h-full overflow-y-auto">
            <table className="w-full table-fixed text-[11px] sm:text-xs text-zinc-100">
              <colgroup>
                <col className="w-24" />
                <col />
                <col />
                <col />
                <col />
                <col />
                <col />
              </colgroup>
              <thead className="sticky top-0 z-10 bg-zinc-800/95 backdrop-blur-sm text-zinc-300 uppercase tracking-wide">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Godzina</th>
                  <th className="px-3 py-2 text-right font-medium">
                    Avg T [°C]
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    Avg H [%]
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    Avg P [hPa]
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    Słońce [h]
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    Deszcz [h]
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    Max wiatr [m/s]
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-700/40">
                {loading
                  ? Array.from({ length: hours }).map((_, i) => (
                      <tr key={`sk-${i}`} className="bg-zinc-700/20">
                        <td className="px-3 py-2">
                          <div className="h-3.5 w-16 bg-zinc-600/60 rounded animate-pulse" />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="h-3.5 w-12 bg-zinc-600/60 rounded ml-auto animate-pulse" />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="h-3.5 w-12 bg-zinc-600/60 rounded ml-auto animate-pulse" />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="h-3.5 w-14 bg-zinc-600/60 rounded ml-auto animate-pulse" />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="h-3.5 w-10 bg-zinc-600/60 rounded ml-auto animate-pulse" />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="h-3.5 w-10 bg-zinc-600/60 rounded ml-auto animate-pulse" />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <div className="h-3.5 w-16 bg-zinc-600/60 rounded ml-auto animate-pulse" />
                        </td>
                      </tr>
                    ))
                  : rows.map((r) => (
                      <tr key={r.hour_label} className="hover:bg-zinc-700/30">
                        <td className="px-3 py-2 font-medium whitespace-nowrap">
                          {formatHour(r.hour_label)}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {r.avg_temperature}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {r.avg_humidity}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {r.avg_pressure}
                        </td>
                        <td className="px-3 py-2 text-right">{r.sun_hours}</td>
                        <td className="px-3 py-2 text-right">{r.rain_hours}</td>
                        <td className="px-3 py-2 text-right">{r.max_wind}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
