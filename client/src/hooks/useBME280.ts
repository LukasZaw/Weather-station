import { useEffect, useRef, useState } from "react";

export type BME280Row = {
  id: number;
  temperature: number;
  humidity: number;
  pressure: number;
  timestamp: string | null;
};

export type BME280Data = BME280Row | null;

export function useBME280(refreshMs = 30_000) {
  const [data, setData] = useState<BME280Data>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      const res = await fetch(`/data/bme280?limit=1`, { signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const rows: BME280Row[] = await res.json();
      setData(rows?.[0] ?? null);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setError(e?.message ?? "Błąd ładowania danych");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);

    if (refreshMs > 0) {
      timerRef.current = window.setInterval(() => load(), refreshMs);
    }

    return () => {
      ac.abort();
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [refreshMs]);

  return { data, loading, error, reload: () => load() } as const;
}
