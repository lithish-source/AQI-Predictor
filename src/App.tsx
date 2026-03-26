import { useEffect, useRef } from 'react';
import { useAirQuality } from './hooks/useAirQuality';
import { Header } from './components/Header';
import { AqiOverview } from './components/AqiOverview';
import { HealthAdvisory } from './components/HealthAdvisory';
import { PollutantGrid } from './components/PollutantGrid';
import { TrendsChart } from './components/TrendsChart';
import { OutdoorActivityInsight } from './components/OutdoorActivityInsight';
import { WeekdayWeekendChart } from './components/WeekdayWeekendChart';
import { PredictionChart } from './components/PredictionChart';
import { MapPin, Search, RefreshCw } from 'lucide-react';
import './App.css';

function App() {
  const {
    data, loading, error, isLocating,
    historicalRecords, predictions, weekdayStats,
    tomorrowAqi, trendDirection, refreshIn,

    // 🔥 NEW (from hook)
    advice,
    isSafeToGoOut,
    riskLevel,
    weekendPrediction,

    fetchByCity, fetchByGeo, detectLocation,
  } = useAirQuality();

  // Auto-detect location on first mount
  const didInit = useRef(false);
  useEffect(() => {
    if (!didInit.current) {
      didInit.current = true;
      detectLocation();
    }
  }, [detectLocation]);

  return (
    <div className="container" style={{ animation: 'fadeIn 0.5s ease-in' }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes loadProgress { 0% { transform: translateX(-100%); } 100% { transform: translateX(200%); } }
        .spin { animation: spin 1.2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
      <Header
        onSearchCity={fetchByCity}
        onSearchGeo={fetchByGeo}
        onUseLocation={detectLocation}
        loading={loading || isLocating}
      />

      <main>

        {/* Initial state */}
        {!data && !loading && !isLocating && !error && (
          <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Search size={64} style={{ marginBottom: '1.5rem', opacity: 0.2 }} />
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              Welcome to Air Quality Monitor
            </h2>
            <p style={{ maxWidth: '400px', margin: '0 auto 2rem' }}>
              Search for any city globally, or click "Locate Me" to use your current position.
            </p>
            <button
              onClick={detectLocation}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-lg)',
                background: 'var(--text-primary)', color: 'var(--bg-primary)',
                fontWeight: 600, fontSize: '1.1rem', cursor: 'pointer'
              }}
            >
              <MapPin size={20} /> Use My Location
            </button>
          </div>
        )}

        {/* Locating */}
        {isLocating && (
          <div className="card animate-pulse" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <MapPin size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <div style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>
              Requesting location access — please allow in your browser...
            </div>
          </div>
        )}

        {/* Loading */}
        {!isLocating && loading && (
          <div className="card animate-pulse" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <RefreshCw size={48} className="spin" />
            <div style={{ fontSize: '1.25rem', marginTop: '1rem' }}>
              Fetching real-time environmental data...
            </div>
          </div>
        )}

        {/* Error */}
        {error && !isLocating && !loading && (
          <div className="card" style={{ padding: '3rem 2rem', textAlign: 'center', borderColor: 'var(--color-unhealthy)', borderWidth: '2px', background: 'rgba(239,68,68,0.05)' }}>
            <h3 style={{ color: 'var(--color-unhealthy)', marginBottom: '0.75rem' }}>Unable to Load Data</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
            <button onClick={detectLocation} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', borderRadius: 'var(--radius-md)', background: 'var(--text-primary)', color: 'var(--bg-primary)', fontWeight: 600, cursor: 'pointer' }}>
              <MapPin size={16} /> Try Location Again
            </button>
          </div>
        )}

        {/* MAIN DASHBOARD */}
        {!isLocating && !loading && data && !error && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>

            {/* Row 1 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              <AqiOverview
                data={data}
                tomorrowAqi={tomorrowAqi}
                trendDirection={trendDirection}
                refreshIn={refreshIn}
                weekendPrediction={weekendPrediction}
              />

              {/* 🔥 upgraded */}
              <OutdoorActivityInsight
                aqi={data.aqi}
                isSafeToGoOut={isSafeToGoOut}
                riskLevel={riskLevel}
              />
            </div>

            {/* 🔥 Health Advisory (UPGRADED) */}
            <HealthAdvisory
              aqi={data.aqi}
              advice={advice}
              isSafeToGoOut={isSafeToGoOut}
              riskLevel={riskLevel}
            />

            {/* Pollutants */}
            <PollutantGrid iaqi={data.iaqi} />

            {/* Prediction */}
            {historicalRecords.length > 0 && predictions.length > 0 && (
              <PredictionChart
                historical={historicalRecords}
                predictions={predictions}
                trendDirection={trendDirection}
              />
            )}

            {/* Weekend */}
            {weekdayStats.length > 0 && (
              <WeekdayWeekendChart
                stats={weekdayStats}
                records={historicalRecords}
              />
            )}

            {/* Forecast */}
            {data.forecast && (
              <TrendsChart forecast={data.forecast} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;