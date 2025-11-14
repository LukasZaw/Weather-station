import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

type Props = {
  labels: string[];
  data: number[];
  label?: string;
};

export default function SensorChart({ labels, data, label = "" }: Props) {
  const chartData = {
    labels,
    datasets: [
      {
        label,
        data,
        borderColor: "rgb(34,197,94)",
        backgroundColor: "rgba(34,197,94,0.2)",
        tension: 0.2,
        pointRadius: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" as const },
      title: { display: !!label, text: label },
    },
    scales: {
      x: { display: true },
      y: { display: true },
    },
  };

  return (
    <div style={{ width: "100%", height: 360 }}>
      <Line data={chartData} options={options} />
    </div>
  );
}
