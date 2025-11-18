import { useEffect, useState } from "react";

export type HourlySummaryRow = {
  hour_label: string; // "YYYY-MM-DD HH:00"
  avg_temperature: number | null;
  avg_humidity: number | null;
  avg_pressure: number | null;
  sun_hours: number | null; // 0..1 h
  rain_hours: number | null; // 0..1 h
  max_wind: number | null;
};

export function useHourlySummary(hours = 5) {
  const [data, setData] = useState<HourlySummaryRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      setLoading(true);
      const res = await fetch(`/data/hourly-summary?hours=${hours}`, {
        signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = (await res.json()) as HourlySummaryRow[];
      setData(rows);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setError(e?.message ?? "Błąd pobierania podsumowania godzin");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    return () => ac.abort();
  }, [hours]);

  return { data, loading, error, reload: () => load() } as const;
}
