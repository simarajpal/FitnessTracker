import { useEffect, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface WorkoutFrequencyChartProps {
  data: Array<{
    date: string;
    workouts: number;
    caloriesBurned: number;
  }>;
}

export default function WorkoutFrequencyChart({ data }: WorkoutFrequencyChartProps) {
  const chartData = {
    labels: data.map(d => d.date),
    datasets: [
      {
        label: 'Calories Burned',
        data: data.map(d => d.caloriesBurned),
        borderColor: 'hsl(24.6, 95%, 53.1%)',
        backgroundColor: 'hsl(24.6, 95%, 53.1%, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return <Line data={chartData} options={options} />;
}
