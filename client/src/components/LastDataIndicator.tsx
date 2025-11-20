import { useBME280 } from "../hooks/useBME280";

const FRESH_MINUTES = 5;

function formatTime(ts: string | null) {
  if (!ts) return "";
  // Format "YYYY-MM-DD HH:mm:ss"
  const iso = ts.replace(" ", "T");
  const d = new Date(iso);
  return d.toLocaleString("pl-PL", {
    year: "numeric",
    month: "long",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function LastDataIndicator() {
  const { data, loading, error } = useBME280(30_000);
  const ts = data?.timestamp ?? null;

  let ageMin: number | null = null;
  if (ts) {
    const iso = ts.replace(" ", "T");
    const d = new Date(iso);
    ageMin = (Date.now() - d.getTime()) / 60000;
  }
  const fresh = ageMin !== null && ageMin <= FRESH_MINUTES;

  return (
    <div className="flex items-center gap-3 text-sm opacity-80">
      <div className="flex flex-col items-end leading-tight">
        {loading && <span>Ładowanie…</span>}
        {error && <span className="text-rose-400">Błąd</span>}
        {!loading && !error && (
          <>
            <span>{formatTime(ts)}</span>
            <span className="text-xs text-zinc-400">
              {ageMin !== null ? `${Math.floor(ageMin)} min temu` : ""}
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
