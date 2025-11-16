import { useEffect, useRef, useState } from "react";

export type BME280TempStats = {
  current: { temperature: number | null; time: string | null };
  min: { temperature: number | null; time: string | null };
  max: { temperature: number | null; time: string | null };
  windowHours: number;
};

export function useBME280Stats(hours = 24, refreshMs = 30_000) {
  const [data, setData] = useState<BME280TempStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      const res = await fetch(`/data/bme280/stats?hours=${hours}`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as BME280TempStats;
      setData(body);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setError(e?.message ?? "Błąd statystyk BME280");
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
  }, [hours, refreshMs]);

  return { data, loading, error, reload: () => load() } as const;
}
