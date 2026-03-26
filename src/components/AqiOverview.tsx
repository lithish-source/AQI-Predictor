import type { AQIData, WeekendPrediction } from '../services/api';
import { Clock, TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';

export function getAqiCategory(aqi: number) {
  if (aqi <= 50) return { label: 'Good', color: 'var(--color-good)' };
  if (aqi <= 100) return { label: 'Moderate', color: 'var(--color-moderate)' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive Groups', color: 'var(--color-unhealthy-sensitive)' };
  if (aqi <= 200) return { label: 'Unhealthy', color: 'var(--color-unhealthy)' };
  if (aqi <= 300) return { label: 'Very Unhealthy', color: 'var(--color-very-unhealthy)' };
  return { label: 'Hazardous', color: 'var(--color-hazardous)' };
}

interface AqiOverviewProps {
  data: AQIData;
  tomorrowAqi?: number | null;
  trendDirection?: 'improving' | 'worsening' | 'stable';
  refreshIn?: number;
  weekendPrediction?: WeekendPrediction | null;
}

export function AqiOverview({ data, tomorrowAqi, trendDirection = 'stable', refreshIn, weekendPrediction }: AqiOverviewProps) {
  const category = getAqiCategory(data.aqi);
  const tomorrowCategory = tomorrowAqi != null ? getAqiCategory(tomorrowAqi) : null;

  const clampedAqi = Math.min(data.aqi, 500);
  const gaugePercent = Math.min(clampedAqi / 500, 1);

  // Gauge arc parameters
  const R = 52;
  const circumference = Math.PI * R; // half-circle
  const dash = gaugePercent * circumference;

  const trendConfig = {
    improving: { icon: TrendingDown, label: 'Improving', color: 'var(--color-good)' },
    worsening: { icon: TrendingUp, label: 'Worsening', color: 'var(--color-unhealthy)' },
    stable: { icon: Minus, label: 'Stable', color: 'var(--color-moderate)' },
  }[trendDirection];
  const TrendIcon = trendConfig.icon;

  return (
    <div className="card" style={{
      borderLeft: `6px solid ${category.color}`,
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
    }}>
      {/* Top row: city + refresh countdown */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', fontWeight: 500, margin: 0 }}>
          {data.city.name}
        </h2>
        {refreshIn != null && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <Clock size={12} />
            Refreshes in {Math.floor(refreshIn / 60)}:{String(refreshIn % 60).padStart(2, '0')}
          </div>
        )}
      </div>

      {/* Main content: gauge + AQI number */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
        {/* Semi-circle gauge */}
        <svg width={130} height={72} viewBox="0 0 130 72" style={{ flexShrink: 0 }}>
          {/* Track */}
          <path
            d="M 13 65 A 52 52 0 0 1 117 65"
            fill="none"
            stroke="var(--border-color)"
            strokeWidth={10}
            strokeLinecap="round"
          />
          {/* Fill */}
          <path
            d="M 13 65 A 52 52 0 0 1 117 65"
            fill="none"
            stroke={category.color}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            style={{ transition: 'stroke-dasharray 0.8s ease, stroke 0.5s ease' }}
          />
          {/* Center AQI value */}
          <text x="65" y="62" textAnchor="middle" fontSize="22" fontWeight="700" fill={category.color}>
            {data.aqi}
          </text>
        </svg>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: category.color, marginBottom: '0.25rem' }}>
            {category.label}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Dominant: <strong style={{ color: 'var(--text-primary)' }}>{data.dominentpol.toUpperCase()}</strong>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            Updated: {new Date(data.time.iso).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Bottom: tomorrow + trend */}
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        {tomorrowCategory && tomorrowAqi != null && (
          <div style={{
            flex: 1, minWidth: 100,
            padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-md)',
            background: `color-mix(in srgb, ${tomorrowCategory.color} 8%, transparent)`,
            border: `1px solid color-mix(in srgb, ${tomorrowCategory.color} 30%, transparent)`,
          }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '0.15rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              Tomorrow
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
              <span style={{ fontSize: '1.4rem', fontWeight: 700, color: tomorrowCategory.color }}>{tomorrowAqi}</span>
              <span style={{ fontSize: '0.78rem', color: tomorrowCategory.color }}>{tomorrowCategory.label}</span>
            </div>
          </div>
        )}

        <div style={{
          flex: 1, minWidth: 100,
          padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-md)',
          background: 'rgba(148,163,184,0.07)',
          border: '1px solid var(--border-color)',
          display: 'flex', alignItems: 'center', gap: '0.5rem'
        }}>
          <TrendIcon size={16} color={trendConfig.color} />
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              14-day Trend
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: trendConfig.color }}>
              {trendConfig.label}
            </div>
          </div>
        </div>
      </div>

      {/* Weekend Forecast */}
      {weekendPrediction && (
        <div style={{
          display: 'flex', gap: '0.6rem', flexWrap: 'wrap',
        }}>
          {[weekendPrediction.saturday, weekendPrediction.sunday].map((day, i) => {
            const cat = getAqiCategory(day.predicted_aqi);
            return (
              <div key={i} style={{
                flex: 1, minWidth: 100,
                padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-md)',
                background: `color-mix(in srgb, ${cat.color} 6%, transparent)`,
                border: `1px solid color-mix(in srgb, ${cat.color} 20%, transparent)`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '0.15rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                  <Calendar size={11} />
                  {day.day_label}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 700, color: cat.color }}>{day.predicted_aqi}</span>
                  <span style={{ fontSize: '0.72rem', color: cat.color }}>{cat.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
