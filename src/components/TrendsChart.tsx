import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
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

interface ForecastData {
  day: string;
  avg: number;
  max: number;
  min: number;
}

interface TrendsChartProps {
  forecast?: {
    daily?: {
      pm25?: ForecastData[];
      pm10?: ForecastData[];
      o3?: ForecastData[];
    };
  };
}

export function TrendsChart({ forecast }: TrendsChartProps) {
  if (!forecast || !forecast.daily || (!forecast.daily.pm25 && !forecast.daily.pm10 && !forecast.daily.o3)) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
        No forecast data available for this location.
      </div>
    );
  }

  // Use pm25 primarily, fallback to pm10 or o3 for forecasting trends
  const trendData = forecast.daily.pm25 || forecast.daily.pm10 || forecast.daily.o3 || [];
  
  if (trendData.length === 0) return null;

  const labels = trendData.map(d => new Date(d.day).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }));
  const maxData = trendData.map(d => d.max);
  const avgData = trendData.map(d => d.avg);

  const data = {
    labels,
    datasets: [
      {
        label: 'Max Expected AQI',
        data: maxData,
        borderColor: 'rgba(239, 68, 68, 0.8)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Average Expected AQI',
        data: avgData,
        borderColor: 'rgba(16, 185, 129, 0.8)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
      }
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#64748b',
          font: { family: 'inherit' }
        }
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#64748b' }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b' }
      }
    }
  };

  return (
    <div className="card" style={{ height: '350px', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem', color: 'var(--text-primary)' }}>Air Quality Forecast</h3>
      <div style={{ flex: 1, position: 'relative' }}>
        <Line options={options} data={data} />
      </div>
    </div>
  );
}
