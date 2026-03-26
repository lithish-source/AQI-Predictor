import { Wind, Sun, CloudRain, AlertTriangle, XCircle, CheckCircle2 } from 'lucide-react';

interface OutdoorActivityInsightProps {
  aqi: number;
  isSafeToGoOut?: boolean;
  riskLevel?: 'low' | 'moderate' | 'high';
}

interface InsightConfig {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  activities: { activity: string; ok: boolean }[];
  bgColor: string;
  borderColor: string;
  textColor: string;
  tagLabel: string;
  tagBg: string;
}

function getInsightConfig(aqi: number): InsightConfig {
  if (aqi <= 50) {
    return {
      icon: Sun,
      title: 'Great time to go outside!',
      subtitle: 'Air quality is excellent. No restrictions on outdoor activities.',
      activities: [
        { activity: 'Jogging & Running', ok: true },
        { activity: 'Cycling', ok: true },
        { activity: 'Outdoor Sports', ok: true },
        { activity: 'Walking', ok: true },
      ],
      bgColor: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(16,185,129,0.04) 100%)',
      borderColor: 'var(--color-good)',
      textColor: 'var(--color-good)',
      tagLabel: 'Excellent',
      tagBg: 'rgba(16,185,129,0.15)',
    };
  } else if (aqi <= 100) {
    return {
      icon: Wind,
      title: 'Good conditions outside',
      subtitle: 'Air quality is acceptable. Unusually sensitive individuals should consider moderating activity.',
      activities: [
        { activity: 'Jogging & Running', ok: true },
        { activity: 'Cycling', ok: true },
        { activity: 'Outdoor Sports', ok: true },
        { activity: 'Walking', ok: true },
      ],
      bgColor: 'linear-gradient(135deg, rgba(245,158,11,0.10) 0%, rgba(245,158,11,0.03) 100%)',
      borderColor: 'var(--color-moderate)',
      textColor: 'var(--color-moderate)',
      tagLabel: 'Acceptable',
      tagBg: 'rgba(245,158,11,0.15)',
    };
  } else if (aqi <= 150) {
    return {
      icon: CloudRain,
      title: 'Limit outdoor exposure',
      subtitle: 'Sensitive groups should reduce prolonged outdoor activity. General public is less affected.',
      activities: [
        { activity: 'Jogging & Running', ok: false },
        { activity: 'Light Cycling', ok: true },
        { activity: 'Outdoor Sports', ok: false },
        { activity: 'Short Walks', ok: true },
      ],
      bgColor: 'linear-gradient(135deg, rgba(249,115,22,0.10) 0%, rgba(249,115,22,0.03) 100%)',
      borderColor: 'var(--color-unhealthy-sensitive)',
      textColor: 'var(--color-unhealthy-sensitive)',
      tagLabel: 'Use Caution',
      tagBg: 'rgba(249,115,22,0.15)',
    };
  } else if (aqi <= 200) {
    return {
      icon: AlertTriangle,
      title: 'Avoid strenuous outdoor activities',
      subtitle: 'Everyone may experience health effects. Active children and adults should avoid prolonged outdoor exertion.',
      activities: [
        { activity: 'Jogging & Running', ok: false },
        { activity: 'Cycling', ok: false },
        { activity: 'Outdoor Sports', ok: false },
        { activity: 'Brief Walks only', ok: true },
      ],
      bgColor: 'linear-gradient(135deg, rgba(239,68,68,0.10) 0%, rgba(239,68,68,0.03) 100%)',
      borderColor: 'var(--color-unhealthy)',
      textColor: 'var(--color-unhealthy)',
      tagLabel: 'Unhealthy',
      tagBg: 'rgba(239,68,68,0.15)',
    };
  } else {
    return {
      icon: XCircle,
      title: 'Avoid going outside',
      subtitle: 'Health emergency conditions. Everyone should avoid all outdoor exertion and stay indoors.',
      activities: [
        { activity: 'Jogging & Running', ok: false },
        { activity: 'Cycling', ok: false },
        { activity: 'Outdoor Sports', ok: false },
        { activity: 'Walking', ok: false },
      ],
      bgColor: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(139,92,246,0.04) 100%)',
      borderColor: aqi <= 300 ? 'var(--color-very-unhealthy)' : 'var(--color-hazardous)',
      textColor: aqi <= 300 ? 'var(--color-very-unhealthy)' : 'var(--color-hazardous)',
      tagLabel: aqi <= 300 ? 'Very Unhealthy' : 'Hazardous',
      tagBg: 'rgba(139,92,246,0.15)',
    };
  }
}

const RISK_COLOR: Record<string, string> = {
  low: 'var(--color-good)',
  moderate: 'var(--color-moderate)',
  high: 'var(--color-unhealthy)',
};

export function OutdoorActivityInsight({ aqi, isSafeToGoOut, riskLevel }: OutdoorActivityInsightProps) {
  const cfg = getInsightConfig(aqi);
  const Icon = cfg.icon;

  return (
    <div
      className="card"
      style={{
        background: cfg.bgColor,
        borderColor: cfg.borderColor,
        borderWidth: '2px',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div
          style={{
            width: 44, height: 44, borderRadius: '50%',
            background: cfg.tagBg, display: 'flex',
            alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}
        >
          <Icon size={22} color={cfg.textColor} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: cfg.textColor }}>{cfg.title}</h3>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', padding: '0.2rem 0.55rem', borderRadius: '999px', background: cfg.tagBg, color: cfg.textColor }}>
              {cfg.tagLabel}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {cfg.subtitle}
          </p>
        </div>
      </div>

      {/* Activity Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
        {cfg.activities.map(({ activity, ok }) => (
          <div
            key={activity}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.4rem 0.6rem', borderRadius: 'var(--radius-md)',
              background: ok ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.06)',
              fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 500,
            }}
          >
            {ok
              ? <CheckCircle2 size={14} color="var(--color-good)" />
              : <XCircle size={14} color="var(--color-unhealthy)" />
            }
            {activity}
          </div>
        ))}
      </div>

      {/* Risk level strip — shown when riskLevel is provided from hook */}
      {riskLevel && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0.5rem 0.8rem', borderRadius: 'var(--radius-md)',
          background: 'rgba(148,163,184,0.07)', fontSize: '0.8rem',
        }}>
          <span style={{ color: 'var(--text-secondary)' }}>Risk assessment</span>
          <span style={{ fontWeight: 700, color: RISK_COLOR[riskLevel] }}>
            {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)} risk
            {isSafeToGoOut !== undefined && (
              <span style={{ marginLeft: '0.5rem', opacity: 0.7 }}>
                · {isSafeToGoOut ? 'Going out OK' : 'Stay indoors'}
              </span>
            )}
          </span>
        </div>
      )}
    </div>
  );
}
