import { AlertCircle, Baby, Users, Wind } from 'lucide-react';
import { getAqiCategory } from './AqiOverview';

interface HealthAdvisoryProps {
  aqi: number;
  advice?: string;
  isSafeToGoOut?: boolean;
  riskLevel?: 'low' | 'moderate' | 'high';
}

interface GroupAdvisory {
  label: string;
  icon: React.ElementType;
  recommendation: string;
  severity: 'safe' | 'caution' | 'warning' | 'danger';
}

function getGroupAdvisories(aqi: number): GroupAdvisory[] {
  if (aqi <= 50) {
    return [
      { label: 'Children & Infants', icon: Baby, recommendation: 'Safe for outdoor play. Normal activities with no restrictions.', severity: 'safe' },
      { label: 'Elderly Individuals', icon: Users, recommendation: 'No restrictions. Enjoy regular outdoor activities.', severity: 'safe' },
      { label: 'Respiratory Conditions', icon: Wind, recommendation: 'Conditions are excellent. No special precautions needed.', severity: 'safe' },
    ];
  } else if (aqi <= 100) {
    return [
      { label: 'Children & Infants', icon: Baby, recommendation: 'Generally safe. Unusually sensitive children may want to limit prolonged outdoor play.', severity: 'safe' },
      { label: 'Elderly Individuals', icon: Users, recommendation: 'Mostly safe. If you experience any discomfort, reduce outdoor time.', severity: 'caution' },
      { label: 'Respiratory Conditions', icon: Wind, recommendation: 'Keep inhalers accessible. Limit intense outdoor exertion if you feel any irritation.', severity: 'caution' },
    ];
  } else if (aqi <= 150) {
    return [
      { label: 'Children & Infants', icon: Baby, recommendation: 'Infants should stay indoors. School-age children should avoid prolonged outdoor play and recess.', severity: 'warning' },
      { label: 'Elderly Individuals', icon: Users, recommendation: 'Elderly individuals advised to avoid prolonged outdoor exposure. Keep windows closed.', severity: 'warning' },
      { label: 'Respiratory Conditions', icon: Wind, recommendation: 'Stay indoors if possible. Keep rescue medications nearby. Avoid outdoor exertion.', severity: 'danger' },
    ];
  } else if (aqi <= 200) {
    return [
      { label: 'Children & Infants', icon: Baby, recommendation: 'Infants must remain indoors. Children should not attend outdoor activities or playgrounds.', severity: 'danger' },
      { label: 'Elderly Individuals', icon: Users, recommendation: 'All elderly individuals should remain indoors with windows and doors closed.', severity: 'danger' },
      { label: 'Respiratory Conditions', icon: Wind, recommendation: 'Critical risk. Do not go outside. Use air purifiers indoors. Contact a doctor if symptoms worsen.', severity: 'danger' },
    ];
  } else if (aqi <= 300) {
    return [
      { label: 'Children & Infants', icon: Baby, recommendation: 'Emergency: Keep all infants and children strictly indoors. Air purifiers strongly recommended.', severity: 'danger' },
      { label: 'Elderly Individuals', icon: Users, recommendation: 'Emergency: All elderly must stay indoors. Seek medical attention if breathing difficulties arise.', severity: 'danger' },
      { label: 'Respiratory Conditions', icon: Wind, recommendation: 'Emergency: Immediate indoor refuge required. N95 masks if going out is unavoidable.', severity: 'danger' },
    ];
  } else {
    return [
      { label: 'Children & Infants', icon: Baby, recommendation: 'Hazardous: Keep infants and children completely indoors. Call emergency services if breathing problems occur.', severity: 'danger' },
      { label: 'Elderly Individuals', icon: Users, recommendation: 'Hazardous: Do not leave indoors under any circumstances. Call emergency services if needed.', severity: 'danger' },
      { label: 'Respiratory Conditions', icon: Wind, recommendation: 'Hazardous: Immediate medical attention if outdoors. N95/P100 respirator mandatory if evacuation needed.', severity: 'danger' },
    ];
  }
}

const SEVERITY_STYLES = {
  safe:    { bg: 'rgba(16,185,129,0.07)',  border: 'rgba(16,185,129,0.3)',  iconColor: 'var(--color-good)',               badge: 'rgba(16,185,129,0.15)',  badgeText: 'var(--color-good)',               badgeLabel: 'Safe'    },
  caution: { bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.3)', iconColor: 'var(--color-moderate)',           badge: 'rgba(245,158,11,0.15)', badgeText: 'var(--color-moderate)',           badgeLabel: 'Caution' },
  warning: { bg: 'rgba(249,115,22,0.07)', border: 'rgba(249,115,22,0.3)', iconColor: 'var(--color-unhealthy-sensitive)', badge: 'rgba(249,115,22,0.15)', badgeText: 'var(--color-unhealthy-sensitive)', badgeLabel: 'Warning' },
  danger:  { bg: 'rgba(239,68,68,0.07)',  border: 'rgba(239,68,68,0.3)',  iconColor: 'var(--color-unhealthy)',           badge: 'rgba(239,68,68,0.15)',  badgeText: 'var(--color-unhealthy)',           badgeLabel: 'Danger'  },
};

const RISK_BADGE: Record<string, { label: string; color: string; bg: string }> = {
  low:      { label: 'Low Risk',      color: 'var(--color-good)',     bg: 'rgba(16,185,129,0.12)'  },
  moderate: { label: 'Moderate Risk', color: 'var(--color-moderate)', bg: 'rgba(245,158,11,0.12)' },
  high:     { label: 'High Risk',     color: 'var(--color-unhealthy)', bg: 'rgba(239,68,68,0.12)' },
};

export function HealthAdvisory({ aqi, advice, isSafeToGoOut, riskLevel }: HealthAdvisoryProps) {
  const category = getAqiCategory(aqi);
  const groups = getGroupAdvisories(aqi);

  let generalNote = '';
  if (aqi <= 50)        generalNote = 'Air quality is excellent. Enjoy your usual outdoor activities.';
  else if (aqi <= 100)  generalNote = 'Air quality is acceptable. Sensitive individuals should consider reducing prolonged outdoor exertion.';
  else if (aqi <= 150)  generalNote = 'Sensitive groups may experience health effects. General public is less affected.';
  else if (aqi <= 200)  generalNote = 'Health effects possible for everyone. Active adults and children should limit prolonged outdoor exposure.';
  else if (aqi <= 300)  generalNote = 'Health emergency conditions. The entire population is more likely to be affected.';
  else                  generalNote = 'Hazardous conditions. Everyone should avoid any outdoor exertion.';

  const riskBadge = riskLevel ? RISK_BADGE[riskLevel] : null;

  return (
    <div className="card" style={{ borderColor: category.color, borderWidth: '2px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: category.color }}>
          <AlertCircle size={22} />
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Health Advisory</h3>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {riskBadge && (
            <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.25rem 0.65rem', borderRadius: '999px', background: riskBadge.bg, color: riskBadge.color }}>
              {riskBadge.label}
            </span>
          )}
          {isSafeToGoOut !== undefined && (
            <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.25rem 0.65rem', borderRadius: '999px', background: isSafeToGoOut ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: isSafeToGoOut ? 'var(--color-good)' : 'var(--color-unhealthy)' }}>
              {isSafeToGoOut ? '✓ Safe to go out' : '✗ Stay indoors'}
            </span>
          )}
        </div>
      </div>

      {/* General note — prefer backend advice if available */}
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.55, padding: '0.7rem', borderRadius: 'var(--radius-md)', background: 'rgba(148,163,184,0.07)' }}>
        {advice && advice !== 'Health advice unavailable' ? advice : generalNote}
      </p>

      {/* Per-group advisories */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {groups.map((group) => {
          const s = SEVERITY_STYLES[group.severity];
          const GroupIcon = group.icon;
          return (
            <div key={group.label} style={{ display: 'flex', gap: '0.75rem', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: s.bg, border: `1px solid ${s.border}`, alignItems: 'flex-start' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: s.badge, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <GroupIcon size={18} color={s.iconColor} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{group.label}</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0.15rem 0.45rem', borderRadius: '999px', background: s.badge, color: s.badgeText }}>
                    {s.badgeLabel}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {group.recommendation}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
