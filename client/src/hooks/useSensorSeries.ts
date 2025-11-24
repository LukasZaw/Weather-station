import { useEffect, useRef, useState } from "react";

export interface SensorSeriesPoint {
  t: string; // ISO / "YYYY-MM-DD HH:mm:ss"
  v: number;
}
export interface SensorSeriesData {
  sensor: string;
  metric: string;
  from: string;
  to: string;
  bucket?: number | null;
  points: SensorSeriesPoint[];
  rawCount: number;
}

export function useSensorSeries(
  sensor: string,
  metric: string,
  from: Date,
  to: Date,
  bucketMinutes: number | null,
  refreshMs = 60_000
) {
  const [data, setData] = useState<SensorSeriesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      const params = new URLSearchParams({
        sensor,
        metric,
        from: from.toISOString(),
        to: to.toISOString(),
      });
      if (bucketMinutes) params.set("bucket", String(bucketMinutes));
      const res = await fetch(`/data/raw-series?${params.toString()}`, {
        signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as SensorSeriesData;
      setData(body);
    } catch (e: any) {
      if (e.name === "AbortError") return;
      setError(e.message ?? "Błąd serii");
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
  }, [sensor, metric, from.getTime(), to.getTime(), bucketMinutes, refreshMs]);

  return { data, loading, error, reload: () => load() } as const;
}
