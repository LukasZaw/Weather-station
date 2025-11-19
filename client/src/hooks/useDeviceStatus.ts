import { useEffect, useState } from "react";

export interface DeviceStatus {
  status: "online" | "offline";
  device_id?: string;
  last_seen: string | null;
  uptime_ms?: number | null;
  free_heap?: number | null;
  wifi_rssi?: number | null;
}

export function useDeviceStatus(refreshMs = 60_000) {
  const [data, setData] = useState<DeviceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(signal?: AbortSignal) {
    try {
      setError(null);
      const res = await fetch("/api/ping/status", { signal });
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
