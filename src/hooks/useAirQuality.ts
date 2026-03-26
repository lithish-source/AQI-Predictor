import { useState, useCallback, useEffect, useRef } from 'react';
import { fetchAirQualityByCity, fetchAirQualityByGeo, fetchAdvice, fetchPrediction } from '../services/api';
import type { AQIData, WeekendPrediction } from '../services/api';
import { generateHistoricalDataset } from '../services/dataset';
import { predictNextNDays, predictNextWeekend, getTomorrowPrediction, getTrendDirection } from '../services/prediction';
import type { HistoricalRecord } from '../services/dataset';
import type { PredictionPoint } from '../services/prediction';
import { getWeekdayWeekendStats } from '../services/dataset';
import type { WeekdayStats } from '../services/dataset';

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export interface AirQualityState {
  data: AQIData | null;
  loading: boolean;
  error: string | null;
  isLocating: boolean;
  historicalRecords: HistoricalRecord[];
  predictions: PredictionPoint[];
  weekdayStats: WeekdayStats[];
  tomorrowAqi: number | null;
  trendDirection: 'improving' | 'worsening' | 'stable';
  refreshIn: number;

  // 🔥 NEW
  advice: string;
  isSafeToGoOut: boolean;
  riskLevel: 'low' | 'moderate' | 'high';
  weekendPrediction: WeekendPrediction | null;

  fetchByCity: (city: string) => Promise<void>;
  fetchByGeo: (lat: number, lng: number) => Promise<void>;
  detectLocation: () => void;
}

export function useAirQuality(): AirQualityState {
  const [data, setData] = useState<AQIData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [historicalRecords, setHistoricalRecords] = useState<HistoricalRecord[]>([]);
  const [predictions, setPredictions] = useState<PredictionPoint[]>([]);
  const [weekdayStats, setWeekdayStats] = useState<WeekdayStats[]>([]);
  const [tomorrowAqi, setTomorrowAqi] = useState<number | null>(null);
  const [trendDirection, setTrendDirection] = useState<'improving' | 'worsening' | 'stable'>('stable');
  const [refreshIn, setRefreshIn] = useState<number>(REFRESH_INTERVAL_MS / 1000);

  // 🔥 NEW STATES
  const [advice, setAdvice] = useState<string>('');
  const [isSafeToGoOut, setIsSafeToGoOut] = useState<boolean>(true);
  const [riskLevel, setRiskLevel] = useState<'low' | 'moderate' | 'high'>('low');
  const [weekendPrediction, setWeekendPrediction] = useState<WeekendPrediction | null>(null);

  const lastLocRef = useRef<{ city?: string; lat?: number; lng?: number } | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const computeAnalytics = useCallback(async (aqiData: AQIData) => {
    const records = generateHistoricalDataset(aqiData.aqi, aqiData.city.name);
    const preds = predictNextNDays(records, 3, 30);
    const localWeekend = predictNextWeekend(records, 30);
    const stats = getWeekdayWeekendStats(records);
    const tomorrow = getTomorrowPrediction(records);
    const trend = getTrendDirection(records);

    setHistoricalRecords(records);
    setPredictions(preds);
    setWeekdayStats(stats);
    setTomorrowAqi(tomorrow);
    setTrendDirection(trend);
    if (localWeekend) {
      setWeekendPrediction({
        saturday: { day_label: localWeekend.saturday.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }), predicted_aqi: localWeekend.saturday.predicted },
        sunday: { day_label: localWeekend.sunday.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }), predicted_aqi: localWeekend.sunday.predicted },
      });
    }

    // 🔥 BACKEND ADVICE & PREDICTION
    try {
      const authAdvice = fetchAdvice(aqiData.aqi);
      const authPred = fetchPrediction(aqiData.city.name, aqiData.aqi);
      
      const [adviceRes, predRes] = await Promise.all([authAdvice, authPred]);
      
      setAdvice(adviceRes.advice);
      setTomorrowAqi(predRes.predicted_aqi);
      if (predRes.weekend_prediction) {
        setWeekendPrediction(predRes.weekend_prediction);
      }
    } catch {
      setAdvice('Health advice unavailable');
      // tomorrowAqi remains the local prediction as fallback
    }

    // 🔥 SMART LOGIC (your USP)
    if (aqiData.aqi <= 100) {
      setIsSafeToGoOut(true);
      setRiskLevel('low');
    } else if (aqiData.aqi <= 150) {
      setIsSafeToGoOut(true);
      setRiskLevel('moderate');
    } else {
      setIsSafeToGoOut(false);
      setRiskLevel('high');
    }
  }, []);

  const startAutoRefresh = useCallback((fetchFn: () => Promise<void>) => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);

    setRefreshIn(REFRESH_INTERVAL_MS / 1000);

    countdownRef.current = setInterval(() => {
      setRefreshIn(prev => Math.max(0, prev - 1));
    }, 1000);

    refreshTimerRef.current = setTimeout(async () => {
      await fetchFn();
    }, REFRESH_INTERVAL_MS);
  }, []);

  const fetchByCity = useCallback(async (city: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAirQualityByCity(city);
      setData(result);
      await computeAnalytics(result);
      lastLocRef.current = { city };
      startAutoRefresh(() => fetchByCity(city));
    } catch (err: any) {
      setError(err.message || 'Error fetching data');
    } finally {
      setLoading(false);
    }
  }, [computeAnalytics, startAutoRefresh]);

  const fetchByGeo = useCallback(async (lat: number, lng: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAirQualityByGeo(lat, lng);
      setData(result);
      await computeAnalytics(result);
      lastLocRef.current = { lat, lng };
      startAutoRefresh(() => fetchByGeo(lat, lng));
    } catch (err: any) {
      setError(err.message || 'Error fetching data');
    } finally {
      setLoading(false);
    }
  }, [computeAnalytics, startAutoRefresh]);

  const detectLocation = useCallback(() => {
    setIsLocating(true);
    setError(null);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsLocating(false);
          fetchByGeo(position.coords.latitude, position.coords.longitude);
        },
        () => {
          setIsLocating(false);
          fetchByCity('Chennai');
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setIsLocating(false);
      fetchByCity('Chennai');
    }
  }, [fetchByGeo]);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  return {
    data, loading, error, isLocating,
    historicalRecords, predictions, weekdayStats,
    tomorrowAqi, trendDirection, refreshIn,

    // 🔥 NEW RETURNS
    advice,
    isSafeToGoOut,
    riskLevel,
    weekendPrediction,

    fetchByCity, fetchByGeo, detectLocation,
  };
}