import { useEffect, useRef, useState } from "react";

export type BME280Metric = "temperature" | "humidity" | "pressure";
export type BME280SeriesPoint = { t: string | null; v: number };
export type BME280Series = {
  metric: BME280Metric;
  hours: number;
  bucketMinutes: number;
  data: BME280SeriesPoint[];
};

export function useBME280Series(
  metric: BME280Metric,
  hours = 24,
  bucketMinutes = 15,
  refreshMs = 60_000
) {
  const [data, setData] = useState<BME280Series | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      const params = new URLSearchParams({
        metric,
        hours: String(hours),
        bucketMinutes: String(bucketMinutes),
      });
      const res = await fetch(`/data/bme280/series?${params.toString()}`, {
        signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as BME280Series;
      setData(body);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setError(e?.message ?? "Błąd serii BME280");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    if (refreshMs > 0)
      timerRef.current = window.setInterval(() => load(), refreshMs);
    return () => {
      ac.abort();
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [metric, hours, bucketMinutes, refreshMs]);

  return { data, loading, error, reload: () => load() } as const;
}
