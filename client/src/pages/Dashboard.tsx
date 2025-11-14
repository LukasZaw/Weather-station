import { useEffect, useState, type JSX } from "react";
import SensorChart from "../components/SensorChart.tsx";

type BmeRecord = {
  time: string;
  temperature?: number;
  humidity?: number;
  pressure?: number;
};

export default function Dashboard(): JSX.Element {
  const [labels, setLabels] = useState<string[]>([]);
  const [temperatures, setTemperatures] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const res = await fetch("/data/bme280");
        if (!res.ok) throw new Error("Network response was not ok");
        const json: BmeRecord[] = await res.json();

        if (!mounted) return;

        const mappedLabels = json.map((r) =>
          r.time ? new Date(r.time).toLocaleString() : ""
        );
        const mappedTemps = json.map((r) => Number(r.temperature ?? NaN));

        setLabels(mappedLabels);
        setTemperatures(mappedTemps);
      } catch (err) {
        console.error("Failed to load sensor data:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <main className="p-6 min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-semibold mb-4">Dashboard</h1>

        <section className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          {loading ? (
            <div>Loading…</div>
          ) : (
            <SensorChart
              labels={labels}
              data={temperatures}
              label="Temperatura (°C)"
            />
          )}
        </section>
      </div>
    </main>
  );
}
