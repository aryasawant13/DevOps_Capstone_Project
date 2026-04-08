'use client';
import StatusBadge from './StatusBadge';
import CountdownTimer from './CountdownTimer';
import { useState } from 'react';
import { formatAnnouncement, speak } from '@/lib/voice-engine';

export default function FlightDashboard({ flight, onClose }) {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    if (!flight) return null;

    const airline = flight.airline || {};
    const origin = flight.originAirport || {};
    const dest = flight.destAirport || {};
    const notifications = flight.notifications || [];

    const formatTime = (iso) => {
        if (!iso) return '--:--';
        return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
    };
    const formatDate = (iso) => {
        if (!iso) return '';
        return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    };

    const handleSpeak = () => {
        const text = formatAnnouncement(flight);
        setIsSpeaking(true);
        speak(text, () => setIsSpeaking(false));
    };

    const handleSave = () => {
        setIsSaved(!isSaved);
        try {
            const saved = JSON.parse(localStorage.getItem('savedFlights') || '[]');
            if (isSaved) {
                localStorage.setItem('savedFlights', JSON.stringify(saved.filter(id => id !== flight.id)));
            } else {
                saved.push(flight.id);
                localStorage.setItem('savedFlights', JSON.stringify(saved));
            }
        } catch (e) { }
    };

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}?flight=${flight.id}`);
            alert('Tracking link copied!');
        } catch (e) { }
    };

    return (
        <div className="glass-card p-6 space-y-6 animate-fade-in overflow-y-auto max-h-[calc(100vh-180px)]" style={{ animationDuration: '0.4s' }}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">{airline.logoEmoji}</span>
                    <div>
                        <h2 className="text-xl font-bold text-white font-sora">{flight.flightNumber}</h2>
                        <p className="text-xs text-slate-400">{airline.name} • {flight.aircraft}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={handleSpeak} className={`p-2 rounded-xl transition-all ${isSpeaking ? 'bg-electric/20 text-electric' : 'bg-surface-50 text-slate-400 hover:text-white'}`} title="PA Announcement">
                        🔊
                    </button>
                    <button onClick={handleSave} className={`p-2 rounded-xl transition-all ${isSaved ? 'bg-amber-500/20 text-amber-400' : 'bg-surface-50 text-slate-400 hover:text-white'}`} title="Save Flight">
                        {isSaved ? '★' : '☆'}
                    </button>
                    <button onClick={handleShare} className="p-2 rounded-xl bg-surface-50 text-slate-400 hover:text-white transition-all" title="Share Link">
                        🔗
                    </button>
                    <button onClick={onClose} className="p-2 rounded-xl bg-surface-50 text-slate-400 hover:text-white transition-all">
                        ✕
                    </button>
                </div>
            </div>

            {/* Status Banner */}
            <div className="flex items-center justify-between">
                <StatusBadge status={flight.status} size="lg" />
                {flight.status !== 'cancelled' && flight.status !== 'landed' && (
                    <CountdownTimer
                        targetTime={flight.estimatedArrival || flight.scheduledArrival}
                        label={flight.progress > 0 ? 'Arriving in' : 'Departing in'}
                    />
                )}
            </div>

            {/* Route Detail */}
            <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center">
                {/* Departure */}
                <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-widest text-slate-500">Departure</div>
                    <div className="mono-value text-2xl font-bold text-white">{flight.origin}</div>
                    <div className="text-xs text-slate-400">{origin.city}</div>
                    <div className="flex items-center gap-2 mt-2">
                        <div className="text-[10px] uppercase tracking-wider text-slate-500">Sched</div>
                        <div className="mono-value text-sm text-slate-300">{formatTime(flight.scheduledDeparture)}</div>
                    </div>
                    {flight.actualDeparture && (
                        <div className="flex items-center gap-2">
                            <div className="text-[10px] uppercase tracking-wider text-emerald-500">Actual</div>
                            <div className="mono-value text-sm text-emerald-400">{formatTime(flight.actualDeparture)}</div>
                        </div>
                    )}
                    {origin.weather && (
                        <div className="mt-2 text-xs text-slate-500">
                            {origin.weather.icon} {origin.weather.temp}°C — {origin.weather.condition}
                        </div>
                    )}
                </div>

                {/* Center divider */}
                <div className="flex flex-col items-center gap-2 px-4">
                    <div className="text-2xl">✈️</div>
                    <div className="h-12 w-px bg-gradient-to-b from-electric/40 via-electric/20 to-transparent" />
                    {flight.delayMinutes > 0 && (
                        <div className="mono-value text-xs text-amber-400 font-bold">+{flight.delayMinutes}m</div>
                    )}
                </div>

                {/* Arrival */}
                <div className="space-y-1 text-right">
                    <div className="text-[10px] uppercase tracking-widest text-slate-500">Arrival</div>
                    <div className="mono-value text-2xl font-bold text-white">{flight.destination}</div>
                    <div className="text-xs text-slate-400">{dest.city}</div>
                    <div className="flex items-center gap-2 justify-end mt-2">
                        <div className="text-[10px] uppercase tracking-wider text-slate-500">Sched</div>
                        <div className="mono-value text-sm text-slate-300">{formatTime(flight.scheduledArrival)}</div>
                    </div>
                    {flight.estimatedArrival && (
                        <div className="flex items-center gap-2 justify-end">
                            <div className="text-[10px] uppercase tracking-wider text-emerald-500">Est.</div>
                            <div className="mono-value text-sm text-emerald-400">{formatTime(flight.estimatedArrival)}</div>
                        </div>
                    )}
                    {dest.weather && (
                        <div className="mt-2 text-xs text-slate-500">
                            {dest.weather.icon} {dest.weather.temp}°C — {dest.weather.condition}
                        </div>
                    )}
                </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-3 gap-3">
                <InfoTile label="Gate" value={flight.newGate || flight.gate} alert={!!flight.newGate} />
                <InfoTile label="Altitude" value={flight.altitude > 0 ? `${(flight.altitude).toLocaleString()} ft` : '—'} />
                <InfoTile label="Speed" value={flight.speed > 0 ? `${flight.speed} kts` : '—'} />
            </div>

            {/* Delay Explanation */}
            {flight.delayExplanation && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                    <div className="text-[10px] uppercase tracking-widest text-amber-500 mb-1">Delay Information</div>
                    <p className="text-xs text-amber-200/80 leading-relaxed">{flight.delayExplanation}</p>
                </div>
            )}

            {/* Notifications */}
            {notifications.length > 0 && (
                <div className="space-y-2">
                    <div className="text-[10px] uppercase tracking-widest text-slate-500">Alerts</div>
                    {notifications.map(n => (
                        <div key={n.id} className={`rounded-xl p-3 border text-xs slide-in ${n.severity === 'critical' ? 'bg-red-500/10 border-red-500/20 text-red-300' :
                                n.severity === 'high' ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' :
                                    'bg-surface-50 border-slate-700/50 text-slate-300'
                            }`}>
                            <div className="font-semibold mb-0.5">{n.title}</div>
                            <div className="opacity-80">{n.message}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function InfoTile({ label, value, alert }) {
    return (
        <div className={`rounded-xl p-3 text-center ${alert ? 'bg-red-500/10 border border-red-500/20' : 'bg-surface-50/50'}`}>
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{label}</div>
            <div className={`mono-value text-sm font-bold ${alert ? 'text-red-400' : 'text-white'}`}>{value}</div>
        </div>
    );
}
