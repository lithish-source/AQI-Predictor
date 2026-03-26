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
import type { HistoricalRecord } from '../services/dataset';
import type { PredictionPoint } from '../services/prediction';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
);

interface PredictionChartProps {
  historical: HistoricalRecord[];
  predictions: PredictionPoint[];
  trendDirection: 'improving' | 'worsening' | 'stable';
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };

export function PredictionChart({ historical, predictions, trendDirection }: PredictionChartProps) {
  if (historical.length === 0) return null;

  // Show last 14 historical days + 7 predicted
  const histSlice = historical.slice(-14);

  const histLabels = histSlice.map(r => r.date.toLocaleDateString(undefined, DATE_FORMAT));
  const predLabels = predictions.map(p => p.date.toLocaleDateString(undefined, DATE_FORMAT));
  const allLabels = [...histLabels, ...predLabels];

  // Historical data (null padded on prediction side)
  const histData = [
    ...histSlice.map(r => r.aqi),
    ...predictions.map(() => null),
  ];

  // Predicted data (null padded on historical side, overlapping by 1 for continuity)
  const predData = [
    ...histSlice.map(() => null),
    ...predictions.map(p => p.predicted),
  ];
  // Connect: copy last historical value as first predicted null -> true continuity point
  if (histSlice.length > 0 && predictions.length > 0) {
    predData[histSlice.length - 1] = histSlice[histSlice.length - 1].aqi;
  }

  // Confidence band (upper)
  const upperBand = [
    ...histSlice.map(() => null),
    ...predictions.map(p => p.upper),
  ];
  if (histSlice.length > 0 && predictions.length > 0) {
    upperBand[histSlice.length - 1] = histSlice[histSlice.length - 1].aqi;
  }

  // Confidence band (lower)
  const lowerBand = [
    ...histSlice.map(() => null),
    ...predictions.map(p => p.lower),
  ];
  if (histSlice.length > 0 && predictions.length > 0) {
    lowerBand[histSlice.length - 1] = histSlice[histSlice.length - 1].aqi;
  }

  const data = {
    labels: allLabels,
    datasets: [
      {
        label: 'Historical AQI',
        data: histData,
        borderColor: 'rgba(59, 130, 246, 0.9)',
        backgroundColor: 'rgba(59, 130, 246, 0.08)',
        borderWidth: 2.5,
        pointRadius: 3,
        tension: 0.4,
        fill: false,
        spanGaps: false,
      },
      {
        label: 'Predicted AQI',
        data: predData,
        borderColor: 'rgba(245, 158, 11, 0.9)',
        backgroundColor: 'rgba(245, 158, 11, 0.08)',
        borderWidth: 2.5,
        borderDash: [6, 4],
        pointRadius: 4,
        pointStyle: 'circle',
        tension: 0.4,
        fill: false,
        spanGaps: false,
      },
      {
        label: 'Upper Confidence',
        data: upperBand,
        borderColor: 'rgba(245, 158, 11, 0.15)',
        backgroundColor: 'rgba(245, 158, 11, 0.08)',
        borderWidth: 1,
        borderDash: [3, 3],
        pointRadius: 0,
        tension: 0.4,
        fill: '+1', // fill between upper and lower
        spanGaps: false,
      },
      {
        label: 'Lower Confidence',
        data: lowerBand,
        borderColor: 'rgba(245, 158, 11, 0.15)',
        backgroundColor: 'rgba(245, 158, 11, 0.08)',
        borderWidth: 1,
        borderDash: [3, 3],
        pointRadius: 0,
        tension: 0.4,
        fill: false,
        spanGaps: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#64748b',
          font: { family: 'inherit', size: 11 },
          filter: (item: any) => !item.text.includes('Confidence'),
          boxWidth: 20,
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            if (ctx.dataset.label?.includes('Confidence')) return '';
            return ` ${ctx.dataset.label}: ${ctx.parsed.y ?? 'N/A'}`;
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
        ticks: { color: '#64748b', maxTicksLimit: 10 },
      },
    },
  };

  const trendConfig = {
    improving: { icon: TrendingDown, label: 'Improving trend', color: 'var(--color-good)', bg: 'rgba(16,185,129,0.08)' },
    worsening: { icon: TrendingUp, label: 'Worsening trend', color: 'var(--color-unhealthy)', bg: 'rgba(239,68,68,0.08)' },
    stable: { icon: Minus, label: 'Stable trend', color: 'var(--color-moderate)', bg: 'rgba(245,158,11,0.08)' },
  }[trendDirection];

  const TrendIcon = trendConfig.icon;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
            Historical & Predicted AQI
          </h3>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Last 14 days • Next 3 days forecast with confidence band
          </p>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.4rem',
          padding: '0.35rem 0.75rem', borderRadius: '999px',
          background: trendConfig.bg, fontSize: '0.8rem', color: trendConfig.color, fontWeight: 600
        }}>
          <TrendIcon size={14} />
          {trendConfig.label}
        </div>
      </div>

      {/* Chart */}
      <div style={{ height: '280px', position: 'relative' }}>
        <Line options={options} data={data} />
      </div>

      {/* Legend callout */}
      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
        <span>
          <span style={{ display: 'inline-block', width: 24, height: 2, background: 'rgba(59,130,246,0.9)', verticalAlign: 'middle', marginRight: 4 }} />
          Historical (actual data)
        </span>
        <span>
          <span style={{ display: 'inline-block', width: 24, height: 2, background: 'rgba(245,158,11,0.9)', verticalAlign: 'middle', marginRight: 4, borderTop: '2px dashed rgba(245,158,11,0.9)' }} />
          Predicted (linear trend)
        </span>
        <span>
          <span style={{ display: 'inline-block', width: 24, height: 8, background: 'rgba(245,158,11,0.15)', verticalAlign: 'middle', marginRight: 4, borderRadius: 2 }} />
          ±15% confidence band
        </span>
      </div>
    </div>
  );
}
