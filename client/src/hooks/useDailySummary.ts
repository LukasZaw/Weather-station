import { useEffect, useRef, useState } from "react";

export type DailySummaryRow = {
  date: string; // YYYY-MM-DD
  avg_temperature: number | null;
  avg_humidity: number | null;
  avg_pressure: number | null;
  sun_hours: number | null;
  rain_hours: number | null;
  max_wind: number | null;
};

export function useDailySummary(days = 5) {
  const [data, setData] = useState<DailySummaryRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  //   const loadedRef = useRef(false); // to load only once

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      setLoading(true);
      const res = await fetch(`/data/daily-summary?days=${days}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = (await res.json()) as DailySummaryRow[];
      setData(rows);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setError(e?.message ?? "Błąd pobierania podsumowania dni");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // if (loadedRef.current) return;
    // loadedRef.current = true;
    const ac = new AbortController();
    load(ac.signal);
    return () => ac.abort();
  }, [days]);

  return { data, loading, error, reload: () => load() } as const;
}
