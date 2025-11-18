import { useEffect, useState } from "react";

export interface SensorStamp {
  timestamp: string | null;
  ageMinutes: number | null;
}

export interface SystemStatus {
  bme280:
    | (SensorStamp & {
        temperature: number;
        humidity: number;
        pressure: number;
      })
    | null;
  anemometer: (SensorStamp & { wind_speed: number }) | null;
  bh1750: (SensorStamp & { light_level: number }) | null;
  yl83: (SensorStamp & { is_raining: boolean }) | null;
  mq135: (SensorStamp & { air_quality_index: number }) | null;
  generated_at: string;
}

export function useSystemStatus(refreshMs = 30_000) {
  const [data, setData] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      const res = await fetch("/data/system-status", { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData(await res.json());
    } catch (e: any) {
      if (e.name === "AbortError") return;
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    if (refreshMs > 0) {
      const id = setInterval(() => load(), refreshMs);
      return () => {
        ac.abort();
        clearInterval(id);
      };
    }
    return () => ac.abort();
  }, [refreshMs]);

  return { data, loading, error, reload: () => load() } as const;
}
