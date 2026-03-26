import type { HistoricalRecord } from './dataset';

export interface PredictionPoint {
  date: Date;
  predicted: number;
  upper: number; // +15% confidence band
  lower: number; // -15% confidence band
  isWeekend: boolean;
}

/**
 * Least-squares linear regression.
 * x: array of numeric indices, y: AQI values
 * Returns slope and intercept.
 */
function linearRegression(x: number[], y: number[]): { slope: number; intercept: number } {
  const n = x.length;
  if (n === 0) return { slope: 0, intercept: 0 };

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
  const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);

  const denominator = n * sumX2 - sumX * sumX;
  if (denominator === 0) return { slope: 0, intercept: sumY / n };

  const slope = (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

/**
 * Day-of-week adjustment factors (same as dataset generator).
 * Applied on top of the linear trend to capture cyclical patterns.
 * Index: 0=Sun, 1=Mon, ..., 6=Sat
 */
const DOW_ADJUSTMENT = [1.12, 0.88, 0.90, 0.92, 0.94, 1.06, 1.16];

/**
 * Predict AQI for the next `n` days using linear regression on the provided historical records.
 * Uses the last `trainingDays` records for training.
 */
export function predictNextNDays(
  records: HistoricalRecord[],
  n = 3,
  trainingDays = 30
): PredictionPoint[] {
  // Use only the most recent training window
  const trainingData = records.slice(-trainingDays);
  if (trainingData.length < 5) return [];

  const x = trainingData.map((_, i) => i);
  const y = trainingData.map(r => r.aqi);

  const { slope, intercept } = linearRegression(x, y);

  const lastIndex = trainingData.length - 1;
  const predictions: PredictionPoint[] = [];

  for (let i = 1; i <= n; i++) {
    const futureIndex = lastIndex + i;
    const trend = intercept + slope * futureIndex;

    const futureDate = new Date(trainingData[trainingData.length - 1].date);
    futureDate.setDate(futureDate.getDate() + i);
    const dow = futureDate.getDay();
    const isWeekend = dow === 0 || dow === 6;

    // Apply day-of-week cyclical adjustment
    const predicted = Math.max(1, Math.min(500, Math.round(trend * DOW_ADJUSTMENT[dow])));
    const margin = Math.round(predicted * 0.15);

    predictions.push({
      date: futureDate,
      predicted,
      upper: Math.min(500, predicted + margin),
      lower: Math.max(1, predicted - margin),
      isWeekend,
    });
  }

  return predictions;
}

/**
 * Predict AQI for the upcoming Saturday and Sunday.
 */
export function predictNextWeekend(
  records: HistoricalRecord[],
  trainingDays = 30
): { saturday: PredictionPoint; sunday: PredictionPoint } | null {
  const trainingData = records.slice(-trainingDays);
  if (trainingData.length < 5) return null;

  const x = trainingData.map((_, i) => i);
  const y = trainingData.map(r => r.aqi);
  const { slope, intercept } = linearRegression(x, y);

  const lastIndex = trainingData.length - 1;
  const lastDate = new Date(trainingData[trainingData.length - 1].date);
  const today = lastDate.getDay(); // 0=Sun..6=Sat

  // Days until next Saturday (6)
  let daysUntilSat = (6 - today + 7) % 7;
  if (daysUntilSat === 0) daysUntilSat = 7;

  const makePred = (daysAhead: number): PredictionPoint => {
    const futureIndex = lastIndex + daysAhead;
    const trend = intercept + slope * futureIndex;
    const futureDate = new Date(lastDate);
    futureDate.setDate(futureDate.getDate() + daysAhead);
    const dow = futureDate.getDay();
    const predicted = Math.max(1, Math.min(500, Math.round(trend * DOW_ADJUSTMENT[dow])));
    const margin = Math.round(predicted * 0.15);
    return {
      date: futureDate,
      predicted,
      upper: Math.min(500, predicted + margin),
      lower: Math.max(1, predicted - margin),
      isWeekend: true,
    };
  };

  return {
    saturday: makePred(daysUntilSat),
    sunday: makePred(daysUntilSat + 1),
  };
}

/**
 * Gets tomorrow's predicted AQI value.
 */
export function getTomorrowPrediction(records: HistoricalRecord[]): number | null {
  const preds = predictNextNDays(records, 1);
  return preds.length > 0 ? preds[0].predicted : null;
}

/**
 * Gets a trend direction label based on regression slope.
 */
export function getTrendDirection(records: HistoricalRecord[]): 'improving' | 'worsening' | 'stable' {
  const recent = records.slice(-14);
  if (recent.length < 5) return 'stable';

  const x = recent.map((_, i) => i);
  const y = recent.map(r => r.aqi);
  const { slope } = linearRegression(x, y);

  if (slope > 1.5) return 'worsening';
  if (slope < -1.5) return 'improving';
  return 'stable';
}
