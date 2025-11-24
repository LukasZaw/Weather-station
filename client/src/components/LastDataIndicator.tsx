import { useBME280 } from "../hooks/useBME280";

const FRESH_MINUTES = 5;

function formatTime(ts: string | null) {
  if (!ts) return "";
  const iso = ts.replace(" ", "T");
  const d = new Date(iso);
  return d.toLocaleString("pl-PL", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function LastDataIndicator() {
  const { data, loading, error } = useBME280(30_000);
  const ts = data?.timestamp ?? null;

  let ageSeconds: number | null = null;
  let ageMinutes: number | null = null;
  if (ts) {
    const d = new Date(ts.replace(" ", "T"));
    ageSeconds = (Date.now() - d.getTime()) / 1000;
    ageMinutes = ageSeconds / 60;
  }
  const fresh = ageMinutes !== null && ageMinutes <= FRESH_MINUTES;

  return (
    <div className="flex items-center gap-2 text-sm opacity-80">
      <div className="flex flex-col items-end leading-tight">
        {loading && <span>Ładowanie…</span>}
        {error && <span className="text-rose-400">Błąd</span>}
        {!loading && !error && (
          <>
            <span className="sm:text-sm text-xs">{formatTime(ts)}</span>
            <span className="text-xs text-zinc-400">
              {ageSeconds !== null
                ? ageSeconds < 120
                  ? `${Math.floor(ageSeconds)} sekund temu`
                  : `${Math.floor(ageMinutes!)} min temu`
                : ""}
            </span>
          </>
        )}
      </div>
      <div
        className={
          "w-1.5 h-9 rounded-sm " +
          (loading
            ? "bg-zinc-500 animate-pulse"
            : error
            ? "bg-rose-600 animate-pulse"
            : fresh
            ? "bg-emerald-500 animate-pulse"
            : "bg-rose-500 animate-pulse")
        }
        aria-hidden="true"
      />
    </div>
  );
}
