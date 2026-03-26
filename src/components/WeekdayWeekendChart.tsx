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
import type { WeekdayStats } from '../services/dataset';
import { getWeekendComparison } from '../services/dataset';
import type { HistoricalRecord } from '../services/dataset';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface WeekdayWeekendChartProps {
  stats: WeekdayStats[];
  records: HistoricalRecord[];
}

function getAqiBarColor(aqi: number, isWeekend: boolean): string {
  const alpha = isWeekend ? '0.9' : '0.65';
  if (aqi <= 50) return `rgba(16,185,129,${alpha})`;
  if (aqi <= 100) return `rgba(245,158,11,${alpha})`;
  if (aqi <= 150) return `rgba(249,115,22,${alpha})`;
  if (aqi <= 200) return `rgba(239,68,68,${alpha})`;
  return `rgba(139,92,246,${alpha})`;
}

export function WeekdayWeekendChart({ stats, records }: WeekdayWeekendChartProps) {
  const comparison = getWeekendComparison(records);

  const backgroundColors = stats.map(s => getAqiBarColor(s.avg, s.isWeekend));
  const borderColors = stats.map(s => getAqiBarColor(s.avg, s.isWeekend).replace(/0\.\d+\)$/, '1)'));

  const chartData = {
    labels: stats.map(s => s.label),
    datasets: [
      {
        label: 'Average AQI',
        data: stats.map(s => s.avg),
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            const idx = ctx.dataIndex;
            const isWeekend = stats[idx].isWeekend;
            return ` AQI: ${ctx.parsed.y}  ${isWeekend ? '(Weekend)' : '(Weekday)'}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#64748b' },
        title: { display: true, text: 'AQI', color: '#64748b', font: { size: 11 } },
      },
      x: {
        grid: { display: false },
        ticks: { color: '#64748b' },
      },
    },
  };

  const TrendIcon =
    comparison.weekendsHigher ? TrendingUp : comparison.percentDiff < 3 ? ArrowRight : TrendingDown;
  const trendColor =
    comparison.weekendsHigher ? 'var(--color-unhealthy)' : 'var(--color-good)';

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
            Weekday vs Weekend Pollution
          </h3>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            90-day historical pattern analysis
          </p>
        </div>

        {/* Summary badges */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{
            padding: '0.35rem 0.75rem', borderRadius: '999px',
            background: 'rgba(148,163,184,0.12)', fontSize: '0.78rem', color: 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', gap: '0.3rem'
          }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: 'rgba(148,163,184,0.6)', display: 'inline-block' }} />
            Weekday avg: <strong style={{ color: 'var(--text-primary)' }}>{comparison.weekdayAvg}</strong>
          </div>
          <div style={{
            padding: '0.35rem 0.75rem', borderRadius: '999px',
            background: comparison.weekendsHigher ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)',
            fontSize: '0.78rem', color: 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', gap: '0.3rem'
          }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: comparison.weekendsHigher ? 'var(--color-unhealthy)' : 'var(--color-good)', display: 'inline-block' }} />
            Weekend avg: <strong style={{ color: 'var(--text-primary)' }}>{comparison.weekendAvg}</strong>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={{ height: '220px', position: 'relative' }}>
        <Bar options={options} data={chartData} />
      </div>

      {/* Insight strip */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.6rem 0.9rem', borderRadius: 'var(--radius-md)',
        background: comparison.weekendsHigher ? 'rgba(239,68,68,0.06)' : 'rgba(16,185,129,0.06)',
        fontSize: '0.85rem', color: 'var(--text-primary)'
      }}>
        <TrendIcon size={16} color={trendColor} />
        Weekend pollution is{' '}
        <strong style={{ color: trendColor }}>
          {comparison.percentDiff}% {comparison.weekendsHigher ? 'higher' : 'lower'}
        </strong>{' '}
        than weekdays in this location.
      </div>
    </div>
  );
}
