export interface HistoricalRecord {
  date: Date;
  dayOfWeek: number; // 0=Sun, 1=Mon, ..., 6=Sat
  aqi: number;
  isWeekend: boolean;
}

export interface WeekdayStats {
  label: string;
  avg: number;
  isWeekend: boolean;
}

/**
 * Generates a synthetic 90-day rolling AQI dataset anchored to a base AQI value.
 * Encodes realistic patterns:
 * - Weekends are ~15–25% higher (more vehicles, outdoor burning, etc.)
 * - AQI dips slightly over time (trend component)
 * - Random Gaussian-like noise added per day
 */
export function generateHistoricalDataset(baseAqi: number, _cityName?: string): HistoricalRecord[] {
  const records: HistoricalRecord[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Seasonal multiplier based on month (higher in winter months)
  const month = today.getMonth(); // 0-11
  const seasonMultiplier = month >= 10 || month <= 1 ? 1.2 : month >= 3 && month <= 7 ? 0.9 : 1.0;

  // Day-of-week pollution multipliers (0=Sun...6=Sat)
  const dowMultiplier = [1.18, 0.88, 0.90, 0.92, 0.94, 1.08, 1.22];

  for (let i = 89; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dow = date.getDay();
    const isWeekend = dow === 0 || dow === 6;

    // Trend: slight downward over 90 days (environmental improvements)
    const trendFactor = 1 - (89 - i) * 0.001;

    // Noise: deterministic pseudo-random based on date seed
    const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    const noise = ((seed * 9301 + 49297) % 233280) / 233280; // 0–1
    const noiseFactor = 0.82 + noise * 0.36; // 0.82–1.18 range

    const rawAqi = Math.round(
      baseAqi * dowMultiplier[dow] * seasonMultiplier * trendFactor * noiseFactor
    );

    records.push({
      date,
      dayOfWeek: dow,
      aqi: Math.max(1, Math.min(500, rawAqi)),
      isWeekend,
    });
  }

  return records;
}

/**
 * Compute average AQI per day of week from historical records.
 * Returns array of 7 entries (Mon–Sun ordering for display).
 */
export function getWeekdayWeekendStats(records: HistoricalRecord[]): WeekdayStats[] {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  // Map from display index (0=Mon) to JS getDay() index (1=Mon)
  const jsDay = [1, 2, 3, 4, 5, 6, 0];
  const weekendSet = new Set([5, 6]); // display indices 5=Sat, 6=Sun

  return labels.map((label, i) => {
    const dayRecords = records.filter(r => r.dayOfWeek === jsDay[i]);
    const avg = dayRecords.length
      ? Math.round(dayRecords.reduce((sum, r) => sum + r.aqi, 0) / dayRecords.length)
      : 0;
    return { label, avg, isWeekend: weekendSet.has(i) };
  });
}

/**
 * Get weekday vs weekend summary comparison.
 */
export function getWeekendComparison(records: HistoricalRecord[]): {
  weekdayAvg: number;
  weekendAvg: number;
  percentDiff: number;
  weekendsHigher: boolean;
} {
  const weekdays = records.filter(r => !r.isWeekend);
  const weekends = records.filter(r => r.isWeekend);

  const weekdayAvg = weekdays.length
    ? Math.round(weekdays.reduce((s, r) => s + r.aqi, 0) / weekdays.length)
    : 0;
  const weekendAvg = weekends.length
    ? Math.round(weekends.reduce((s, r) => s + r.aqi, 0) / weekends.length)
    : 0;

  const diff = weekdayAvg > 0 ? Math.round(((weekendAvg - weekdayAvg) / weekdayAvg) * 100) : 0;

  return {
    weekdayAvg,
    weekendAvg,
    percentDiff: Math.abs(diff),
    weekendsHigher: weekendAvg >= weekdayAvg,
  };
}

/**
 * Get last N days of historical records for charting.
 */
export function getRecentRecords(records: HistoricalRecord[], days: number): HistoricalRecord[] {
  return records.slice(-days);
}
