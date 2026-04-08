'use client';
import { useState, useEffect, useMemo, useCallback } from 'react';
import SearchBar from '@/components/SearchBar';
import FlightCard from '@/components/FlightCard';
import FlightDashboard from '@/components/FlightDashboard';
import DepartureBoard from '@/components/DepartureBoard';
import StatusBadge from '@/components/StatusBadge';
import { searchFlights, getFlightById, airports, airlines, weatherData } from '@/lib/flight-engine';
import dynamic2 from 'next/dynamic';

const FlightMap = dynamic2(() => import('@/components/FlightMap'), { ssr: false });

// Enrich a scheduled flight with airline/airport details
function enrichScheduledFlight(f) {
  const airline = airlines[f.airlineCode] || { code: f.airlineCode, name: f.airlineCode, color: '#4FA3FF', logoEmoji: '✈️' };
  const originAirport = airports[f.origin] || { iata: f.origin, city: f.origin, country: '', lat: 0, lng: 0 };
  const destAirport = airports[f.destination] || { iata: f.destination, city: f.destination, country: '', lat: 0, lng: 0 };

  const statusTextMap = { on_time: 'On Time', delayed: 'Delayed', cancelled: 'Cancelled', boarding: 'Boarding', landed: 'Landed' };

  return {
    ...f,
    airline: { code: airline.code, name: airline.name, color: airline.color, logoEmoji: airline.logoEmoji },
    originAirport: { ...originAirport, weather: weatherData[f.origin] },
    destAirport: { ...destAirport, weather: weatherData[f.destination] },
    statusText: statusTextMap[f.status] || f.status,
    notifications: f.delayMinutes > 30 ? [{ id: `${f.id}-delay`, type: 'delay', title: 'Flight Delayed', message: `${f.flightNumber} delayed by ${f.delayMinutes}min`, time: new Date().toISOString(), severity: f.delayMinutes >= 60 ? 'high' : 'medium' }] : [],
    delayExplanation: f.delayMinutes > 0 ? `${f.flightNumber} is delayed by ${f.delayMinutes} minutes. ${airline.name} apologises for the inconvenience.` : null,
    position: { lat: originAirport.lat, lng: originAirport.lng },
  };
}

export default function Home() {
  const [allFlights, setAllFlights] = useState([]);
  const [liveFlights, setLiveFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [view, setView] = useState('board');
  const [currentTime, setCurrentTime] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [dataSource, setDataSource] = useState('loading');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [liveCount, setLiveCount] = useState(0);

  // Load scheduled flights from API & merge with mock data
  const loadFlights = useCallback(async () => {
    try {
      const res = await fetch('/api/flights/schedule');
      if (res.ok) {
        const data = await res.json();
        const enriched = data.flights.map(f => enrichScheduledFlight(f));
        setAllFlights(enriched);
        setDataSource('schedule');
        setLastUpdated(new Date());
      }
    } catch (e) {
      // Fallback to mock data
      setAllFlights(searchFlights(''));
      setDataSource('mock');
    }
  }, []);

  // Fetch live OpenSky data for the map
  const loadLiveData = useCallback(async () => {
    try {
      const res = await fetch('/api/flights/live');
      if (res.ok) {
        const data = await res.json();
        if (data.flights && data.flights.length > 0) {
          setLiveFlights(data.flights);
          setLiveCount(data.count);
          setDataSource(prev => prev === 'schedule' ? 'live' : prev);
        }
      }
    } catch (e) { /* OpenSky may be rate limited, that's fine */ }
  }, []);

  useEffect(() => {
    loadFlights();
    loadLiveData();
    // Poll schedule every 60s, live data every 30s
    const scheduleTimer = setInterval(loadFlights, 60000);
    const liveTimer = setInterval(loadLiveData, 30000);
    return () => { clearInterval(scheduleTimer); clearInterval(liveTimer); };
  }, [loadFlights, loadLiveData]);

  // Live clock
  useEffect(() => {
    setMounted(true);
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSelectFlight = (flight) => {
    // If it's a scheduled flight, use enriched version
    const found = allFlights.find(f => f.id === flight.id);
    setSelectedFlight(found || flight);
  };

  // Stats
  const stats = useMemo(() => {
    const s = { total: allFlights.length, onTime: 0, delayed: 0, cancelled: 0, inAir: 0 };
    allFlights.forEach(f => {
      if (f.status === 'on_time') s.onTime++;
      if (f.status === 'delayed') s.delayed++;
      if (f.status === 'cancelled') s.cancelled++;
      if (f.progress > 0 && f.progress < 1) s.inAir++;
    });
    return s;
  }, [allFlights]);

  return (
    <div className="min-h-screen bg-navy grid-bg">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-navy/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Logo */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="w-10 h-10 rounded-xl bg-electric/10 flex items-center justify-center border border-electric/20">
                <span className="text-xl">✈️</span>
              </div>
              <div>
                <h1 className="text-lg font-sora font-bold text-white tracking-tight">
                  Sky<span className="text-electric">Pulse</span>
                </h1>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Live Flight Tracker</p>
              </div>
            </div>

            {/* Search */}
            <div className="flex-1 w-full sm:w-auto sm:px-6">
              <SearchBar onSelectFlight={handleSelectFlight} />
            </div>

            {/* Clock */}
            <div className="hidden md:flex items-center gap-4 flex-shrink-0">
              <div className="text-right" suppressHydrationWarning>
                <div className="mono-value text-lg text-white font-bold tabular-nums" suppressHydrationWarning>
                  {mounted && currentTime ? currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : '--:--:--'}
                </div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider" suppressHydrationWarning>
                  {mounted && currentTime ? currentTime.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Stats bar */}
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          <StatPill label="Total" value={stats.total} color="text-white" />
          <StatPill label="In Air" value={stats.inAir} color="text-electric" />
          <StatPill label="On Time" value={stats.onTime} color="text-emerald-400" />
          <StatPill label="Delayed" value={stats.delayed} color="text-amber-400" />
          <StatPill label="Cancelled" value={stats.cancelled} color="text-red-400" />
          {liveCount > 0 && <StatPill label="Live Aircraft" value={liveCount} color="text-cyan-400" />}
          {/* Data source indicator */}
          {mounted && lastUpdated && (
            <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
              <span className={`w-1.5 h-1.5 rounded-full ${dataSource === 'live' ? 'bg-emerald-400 pulse-green' : 'bg-amber-400'}`} />
              <span className="text-[9px] uppercase tracking-wider text-slate-500">
                {dataSource === 'live' ? 'Live' : dataSource === 'schedule' ? 'Scheduled' : 'Mock'}
                {' · '}{lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
              </span>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setView('board')}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${view === 'board' ? 'bg-electric/20 text-electric' : 'text-slate-400 hover:text-white'}`}
            >
              Board
            </button>
            <button
              onClick={() => setView('cards')}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${view === 'cards' ? 'bg-electric/20 text-electric' : 'text-slate-400 hover:text-white'}`}
            >
              Cards
            </button>
          </div>
        </div>
      </div>

      {/* Map — Full Width on Top */}
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 pb-4">
        <div style={{ height: '60vh', minHeight: '450px' }}>
          <FlightMap flight={selectedFlight} allFlights={allFlights} liveFlights={liveFlights} />
        </div>
      </div>

      {/* Main Content — Board + Dashboard below map */}
      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Flight List / Board */}
          <div className={`${selectedFlight ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4 transition-all duration-300`}>
            {view === 'board' ? (
              <DepartureBoard flights={allFlights} onSelectFlight={handleSelectFlight} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {allFlights.map(f => (
                  <FlightCard
                    key={f.id}
                    flight={f}
                    isSelected={selectedFlight?.id === f.id}
                    onClick={handleSelectFlight}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Dashboard (when flight selected) */}
          {selectedFlight && (
            <div className="lg:col-span-5">
              <FlightDashboard flight={selectedFlight} onClose={() => setSelectedFlight(null)} />
            </div>
          )}
        </div>
      </main>

      {/* Model attribution footer */}
      <footer className="border-t border-slate-800/50 bg-navy/50">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] uppercase tracking-widest text-slate-600">
            <span>🧠 Claude — Backend Brain</span>
            <span>🎨 Gemini — UI Engine</span>
            <span>🗺️ GPT-4o — Map Renderer</span>
            <span>📝 Mistral — Alert NLP</span>
            <span>🔊 Whisper + ElevenLabs — Voice</span>
            <span>🖼️ Stable Diffusion — Images</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatPill({ label, value, color }) {
  return (
    <div className="flex items-center gap-2 bg-surface/50 px-3 py-1.5 rounded-lg border border-slate-800/50 flex-shrink-0">
      <span className={`mono-value text-sm font-bold ${color}`}>{value}</span>
      <span className="text-[10px] uppercase tracking-wider text-slate-500">{label}</span>
    </div>
  );
}
