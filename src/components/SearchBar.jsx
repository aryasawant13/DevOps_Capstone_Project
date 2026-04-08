'use client';
import { useState, useRef, useEffect } from 'react';
import { searchFlights } from '@/lib/flight-engine';

export default function SearchBar({ onSelectFlight }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const inputRef = useRef(null);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (query.length > 0) {
            const filtered = searchFlights(query).slice(0, 8);
            setResults(filtered);
            setIsOpen(filtered.length > 0);
            setSelectedIndex(-1);
        } else {
            setResults([]);
            setIsOpen(false);
        }
    }, [query]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target) && !inputRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(i => Math.min(i + 1, results.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(i => Math.max(i - 1, 0));
        } else if (e.key === 'Enter' && selectedIndex >= 0) {
            e.preventDefault();
            handleSelect(results[selectedIndex]);
        } else if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    const handleSelect = (flight) => {
        setQuery(flight.flightNumber);
        setIsOpen(false);
        if (onSelectFlight) onSelectFlight(flight);
    };

    const statusDot = (status) => {
        const colors = { on_time: 'bg-emerald-400', delayed: 'bg-amber-400', cancelled: 'bg-red-400', boarding: 'bg-blue-400', landed: 'bg-slate-400' };
        return colors[status] || 'bg-slate-400';
    };

    return (
        <div className="relative w-full max-w-2xl">
            <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => query.length > 0 && setIsOpen(true)}
                    placeholder='Search flights... (e.g. "AI 202", "Mumbai", "Emirates")'
                    className="w-full bg-surface-50/50 border border-slate-700/50 rounded-2xl pl-12 pr-4 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-electric/50 focus:ring-2 focus:ring-electric/20 transition-all text-sm font-mono"
                    id="flight-search"
                />
                {query && (
                    <button
                        onClick={() => { setQuery(''); setResults([]); setIsOpen(false); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>

            {isOpen && (
                <div ref={dropdownRef} className="absolute top-full mt-2 w-full bg-surface border border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl z-50 max-h-[400px] overflow-y-auto">
                    {results.map((flight, idx) => (
                        <button
                            key={flight.id}
                            onClick={() => handleSelect(flight)}
                            className={`w-full flex items-center gap-4 px-5 py-3.5 text-left hover:bg-surface-50/50 transition-colors border-b border-slate-800/50 last:border-0 ${idx === selectedIndex ? 'bg-surface-50/70' : ''}`}
                        >
                            <span className="text-2xl w-10 text-center">{flight.airline?.logoEmoji}</span>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="mono-value text-white font-semibold text-sm">{flight.flightNumber}</span>
                                    <span className="text-xs text-slate-500">•</span>
                                    <span className="text-xs text-slate-400 truncate">{flight.airline?.name}</span>
                                </div>
                                <div className="text-xs text-slate-500 mt-0.5">
                                    {flight.originAirport?.city} → {flight.destAirport?.city}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${statusDot(flight.status)}`} />
                                <span className="text-[10px] uppercase tracking-wider text-slate-400">{flight.statusText}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
