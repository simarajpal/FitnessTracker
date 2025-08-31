import { useEffect, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface CalorieBalanceChartProps {
  data: Array<{
    date: string;
    caloriesConsumed: number;
    caloriesBurned: number;
  }>;
}

export default function CalorieBalanceChart({ data }: CalorieBalanceChartProps) {
  const chartData = {
    labels: data.map(d => d.date),
    datasets: [
      {
        label: 'Consumed',
        data: data.map(d => d.caloriesConsumed),
        backgroundColor: 'hsl(160, 84%, 39%, 0.8)',
      },
      {
        label: 'Burned',
        data: data.map(d => d.caloriesBurned),
        backgroundColor: 'hsl(24.6, 95%, 53.1%, 0.8)',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return <Bar data={chartData} options={options} />;
}
