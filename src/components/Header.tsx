import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { searchCities } from '../services/api';
import type { SearchResult } from '../services/api';

interface HeaderProps {
  onSearchGeo: (lat: number, lng: number) => void;
  onSearchCity: (city: string) => void;
  onUseLocation: () => void;
  loading: boolean;
}

export function Header({ onSearchGeo, onSearchCity, onUseLocation, loading }: HeaderProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await searchCities(searchTerm);
        setResults(res);
        setShowDropdown(true);
      } catch (error) {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearchCity(searchTerm.trim());
      setShowDropdown(false);
      setSearchTerm('');
    }
  };

  const handleSelectCity = (lat: number, lng: number) => {
    onSearchGeo(lat, lng);
    setSearchTerm('');
    setShowDropdown(false);
  };

  return (
    <header className="app-header" style={{ position: 'relative', zIndex: 100 }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Air Quality Monitor</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Real-time environmental insights and forecasting
        </p>
      </div>
      
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <button 
          onClick={onUseLocation}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.25rem',
            padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)',
            background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
            color: 'var(--text-primary)', cursor: loading ? 'not-allowed' : 'pointer'
          }}
          title="Use current location"
        >
          <MapPin size={18} />
          <span style={{ display: 'none', '@media (min-width: 640px)': { display: 'inline' } } as any}>
            Locate Me
          </span>
        </button>
        
        <div ref={wrapperRef} style={{ position: 'relative' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex' }}>
            <input
              type="text"
              placeholder="Search global cities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={loading}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-md) 0 0 var(--radius-md)',
                border: '1px solid var(--border-color)',
                borderRight: 'none',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontFamily: 'inherit',
                width: '260px'
              }}
            />
            <button 
              type="submit"
              disabled={loading}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '0 var(--radius-md) var(--radius-md) 0',
                background: 'var(--text-primary)',
                color: 'var(--bg-primary)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {isSearching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
            </button>
          </form>

          {showDropdown && results.length > 0 && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: '0.5rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 1000,
              maxHeight: '300px',
              overflowY: 'auto'
            }}>
              {results.map((result) => (
                <div
                  key={result.id}
                  onClick={() => handleSelectCity(result.latitude, result.longitude)}
                  style={{
                    padding: '0.75rem 1rem',
                    cursor: 'pointer',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{result.name}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {result.admin1 ? `${result.admin1}, ` : ''}{result.country}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </header>
  );
}
