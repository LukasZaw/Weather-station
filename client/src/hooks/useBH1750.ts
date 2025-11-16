import { useEffect, useRef, useState } from "react";

export type BH1750Row = {
  id: number;
  light_level: number; // lux
  timestamp: string | null;
};

export function useBH1750(refreshMs = 30_000) {
  const [data, setData] = useState<BH1750Row | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      const res = await fetch(`/data/bh1750?limit=1`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows: BH1750Row[] = await res.json();
      setData(rows?.[0] ?? null);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setError(e?.message ?? "Błąd światła");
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
  }, [refreshMs]);

  return { data, loading, error, reload: () => load() } as const;
}
