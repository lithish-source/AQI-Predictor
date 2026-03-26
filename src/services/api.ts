const API_TOKEN = 'demo'; // Using demo token for WAQI feed

export interface AQIData {
  aqi: number;
  idx: number;
  city: {
    geo: [number, number];
    name: string;
    url: string;
  };
  dominentpol: string;
  iaqi: { [key: string]: { v: number } };
  time: { s: string; tz: string; v: number; iso: string };
  forecast?: {
    daily: {
      o3?: Array<{ avg: number; day: string; max: number; min: number }>;
      pm10?: Array<{ avg: number; day: string; max: number; min: number }>;
      pm25?: Array<{ avg: number; day: string; max: number; min: number }>;
    };
  };
}

export const fetchAirQualityByCity = async (city: string): Promise<AQIData> => {
  const response = await fetch(`https://api.waqi.info/feed/${encodeURIComponent(city)}/?token=${API_TOKEN}`);
  const data = await response.json();
  if (data.status !== 'ok') throw new Error(data.data || 'Failed to fetch air quality data for ' + city);
  return data.data;
};

export const fetchAirQualityByGeo = async (lat: number, lng: number): Promise<AQIData> => {
  const response = await fetch(`https://api.waqi.info/feed/geo:${lat};${lng}/?token=${API_TOKEN}`);
  const data = await response.json();
  if (data.status !== 'ok') throw new Error(data.data || 'Failed to fetch air quality data');
  return data.data;
};

export interface SearchResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

export const searchCities = async (keyword: string): Promise<SearchResult[]> => {
  try {
    const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(keyword)}&count=5&language=en&format=json`);
    const data = await response.json();
    return data.results || [];
  } catch (err) {
    return [];
  }
};

const BACKEND_URL = 'http://127.0.0.1:5000/api';

export interface DayPrediction {
  day_label: string;
  predicted_aqi: number;
  is_weekend: boolean;
}

export interface WeekendPrediction {
  saturday: { day_label: string; predicted_aqi: number };
  sunday: { day_label: string; predicted_aqi: number };
}

export interface PredictionResponse {
  predictions: DayPrediction[];
  weekend_prediction: WeekendPrediction;
  predicted_aqi: number;
  source: string;
}

// Prediction from backend
export const fetchPrediction = async (city: string, currentAqi: number): Promise<PredictionResponse> => {
  const res = await fetch(`${BACKEND_URL}/predict?city=${encodeURIComponent(city)}&current_aqi=${currentAqi}`);
  if (!res.ok) throw new Error(`Prediction request failed: ${res.status}`);
  return res.json();
};

// Health advice from backend
export const fetchAdvice = async (aqi: number): Promise<{ advice: string }> => {
  const res = await fetch(`${BACKEND_URL}/advice?aqi=${aqi}`);
  if (!res.ok) throw new Error(`Advice request failed: ${res.status}`);
  return res.json();
};