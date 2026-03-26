import type { AQIData } from '../services/api';

const POL_NAMES: Record<string, string> = {
  pm25: 'PM2.5',
  pm10: 'PM10',
  o3: 'Ozone (O₃)',
  no2: 'Nitrogen Dioxide (NO₂)',
  so2: 'Sulfur Dioxide (SO₂)',
  co: 'Carbon Monoxide (CO)',
};

export function PollutantGrid({ iaqi }: { iaqi: AQIData['iaqi'] }) {
  const pollutants = Object.entries(iaqi).filter(([key]) => POL_NAMES[key]);

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
      gap: '1rem'
    }}>
      {pollutants.map(([key, data]) => (
        <div key={key} className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>
            {POL_NAMES[key] || key.toUpperCase()}
          </span>
          <span style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {data.v}
          </span>
        </div>
      ))}
    </div>
  );
}
