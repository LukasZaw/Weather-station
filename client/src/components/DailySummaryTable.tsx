import { useMemo } from "react";
import { useDailySummary } from "../hooks/useDailySummary";

export default function DailySummaryTable({ days = 5 }: { days?: number }) {
  const { data, loading, error } = useDailySummary(days);

  const rows = useMemo(() => data ?? [], [data]);

  function formatDay(d: string) {
    // d format: YYYY-MM-DD
    const [, m, day] = d.split("-");
    const monthNames = [
      "sty",
      "lut",
      "mar",
      "kwi",
      "maj",
      "cze",
      "lip",
      "sie",
      "wrz",
      "paź",
      "lis",
      "gru",
    ];
    const idx = Number(m) - 1;
    const mon = monthNames[idx] ?? m;
    return `${mon}. ${Number(day)}`;
  }

  return (
    <section className="bg-zinc-800 rounded-xl shadow-xl max-h-64 overflow-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-md sm:text-lg font-semibold px-5 py-2">
          Podsumowanie ostatnich {days} dni
        </h2>
      </div>
      {error ? (
        <div className="text-sm text-rose-400">{error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className=" w-full text-xs border border-zinc-900/50">
            <thead className="text-gray-200 font-semibold rounded-lg bg-zinc-800/40 sticky top-0">
              <tr>
                <th className="text-left px-2 py-2 min-w-12 border-r border-zinc-600/40">
                  Data
                </th>
                <th className="text-right px-2 py-2">Temp [°C]</th>
                <th className="text-right px-2 py-2">Wilg [%]</th>
                <th className="text-right px-2 py-2">P [hPa]</th>
                <th className="text-right px-2 py-2">Słońce [h]</th>
                <th className="text-right px-2 py-2">Deszcz [h]</th>
                <th className="text-right px-2 py-2">Wiatr [m/s]</th>
              </tr>
            </thead>
            <tbody className="text-gray-200 bg-zinc-700/20">
              {loading
                ? Array.from({ length: days }).map((_, i) => (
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
                : rows.map((r) => (
                    <tr
                      key={r.date}
                      className="hover:bg-zinc-700/50 transition-colors border-t border-zinc-600/40 "
                    >
                      <td className="px-2 py-2 font-medium border-r border-zinc-600/40">
                        {formatDay(r.date)}
                      </td>
                      <td className="px-1 py-2 text-right border-t border-zinc-600/40">
                        {r.avg_temperature}
                      </td>
                      <td className="px-1 py-2 text-right border-t border-zinc-600/40">
                        {r.avg_humidity}
                      </td>
                      <td className="px-1 py-2 text-right border-t border-zinc-600/40">
                        {r.avg_pressure}
                      </td>
                      <td className="px-1 py-2 text-right border-t border-zinc-600/40">
                        {r.sun_hours}
                      </td>
                      <td className="px-1 py-2 text-right border-t border-zinc-600/40">
                        {r.rain_hours}
                      </td>
                      <td className="px-1 py-2 text-right border-t border-zinc-600/40">
                        {r.max_wind}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
