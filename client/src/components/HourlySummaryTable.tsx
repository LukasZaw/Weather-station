import { useMemo } from "react";
import { useHourlySummary } from "../hooks/useHourlySummary";

export default function HourlySummaryTable({ hours = 5 }: { hours?: number }) {
  const { data, loading, error } = useHourlySummary(hours);
  const rows = useMemo(() => data ?? [], [data]);

  function formatHour(h: string) {
    // "YYYY-MM-DD HH:00" -> "HH:00"
    const parts = h.split(" ");
    return parts[1] ?? h;
  }

  return (
    <section className="bg-zinc-800 rounded-xl shadow-xl max-h-64 overflow-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-md sm:text-lg font-semibold px-5 py-2">
          Podsumowanie ostatnich {hours} godzin
        </h2>
      </div>

      {error ? (
        <div className="text-sm text-rose-400">{error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className=" w-full text-xs border border-zinc-900/50">
            <thead className="text-gray-200 font-semibold rounded-lg bg-zinc-800/40 sticky top-0">
              <tr>
                <th className="text-left px-1 py-2 min-w-12 border-r border-zinc-600/40">
                  Godzina
                </th>
                <th className="text-right px-2 py-2">Temp [°C]</th>
                <th className="text-right px-2 py-2">Wilg [%]</th>
                <th className="text-right px-2 py-2">P [hPa]</th>
                <th className="text-right px-2 py-2">Słońce [%]</th>
                <th className="text-right px-2 py-2">Deszcz [%]</th>
                <th className="text-right px-2 py-2">Wiatr [m/s]</th>
              </tr>
            </thead>
            <tbody className="text-gray-200 bg-zinc-700/20">
              {loading
                ? Array.from({ length: hours }).map((_, i) => (
                    <tr key={`sk-${i}`} className="bg-zinc-700/40">
                      <td className="px-2 py-2">
                        <div className="h-4 w-24 bg-zinc-600/60 rounded animate-pulse" />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <div className="h-4 w-14 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <div className="h-4 w-14 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <div className="h-4 w-16 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <div className="h-4 w-12 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <div className="h-4 w-12 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                      <td className="px-2 py-2 text-right">
                        <div className="h-4 w-16 bg-zinc-600/60 rounded ms-auto animate-pulse" />
                      </td>
                    </tr>
                  ))
                : rows.map((r) => {
                    const sunPct =
                      r.sun_hours == null
                        ? "-"
                        : (Number(r.sun_hours) * 100).toFixed(0);
                    const rainPct =
                      r.rain_hours == null
                        ? "-"
                        : (Number(r.rain_hours) * 100).toFixed(0);
                    return (
                      <tr
                        key={r.hour_label}
                        className="hover:bg-zinc-700/50 transition-colors border-t border-zinc-600/40 "
                      >
                        <td className="px-2 py-2 font-medium border-r border-zinc-600/40">
                          {formatHour(r.hour_label)}
                        </td>
                        <td className="px-2 py-2 text-right border-t border-zinc-600/40">
                          {r.avg_temperature}
                        </td>
                        <td className="px-2 py-2 text-right border-t border-zinc-600/40">
                          {r.avg_humidity}
                        </td>
                        <td className="px-2 py-2 text-right border-t border-zinc-600/40">
                          {r.avg_pressure}
                        </td>
                        <td className="px-2 py-2 text-right border-t border-zinc-600/40">
                          {`${sunPct}%`}
                        </td>
                        <td className="px-2 py-2 text-right border-t border-zinc-600/40">
                          {`${rainPct}%`}
                        </td>
                        <td className="px-2 py-2 text-right border-t border-zinc-600/40">
                          {r.max_wind}
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
