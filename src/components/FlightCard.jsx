'use client';
import StatusBadge from './StatusBadge';

export default function FlightCard({ flight, isSelected, onClick }) {
    if (!flight) return null;

    const airline = flight.airline || {};
    const origin = flight.originAirport || {};
    const dest = flight.destAirport || {};

    const depTime = flight.actualDeparture || flight.scheduledDeparture;
    const arrTime = flight.estimatedArrival || flight.scheduledArrival;

    const formatTime = (iso) => {
        if (!iso) return '--:--';
        return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    return (
        <button
            onClick={() => onClick?.(flight)}
            className={`w-full text-left glass-card p-4 transition-all duration-300 cursor-pointer group ${isSelected ? 'border-electric/50 glow-electric' : 'hover:border-slate-600/50'
                }`}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-lg">{airline.logoEmoji}</span>
                    <span className="mono-value text-white font-bold text-sm">{flight.flightNumber}</span>
                    <span className="text-[10px] text-slate-500 hidden sm:inline">{airline.name}</span>
                </div>
                <StatusBadge status={flight.status} size="sm" />
            </div>

            {/* Route */}
            <div className="flex items-center gap-3">
                <div className="text-center flex-shrink-0">
                    <div className="mono-value text-white text-lg font-bold">{flight.origin}</div>
                    <div className="text-[10px] text-slate-500 truncate max-w-[80px]">{origin.city}</div>
                    <div className="mono-value text-xs text-slate-400 mt-0.5">{formatTime(depTime)}</div>
                </div>

                {/* Flight path line */}
                <div className="flex-1 relative mx-2">
                    <div className="absolute inset-x-0 top-1/2 h-px bg-slate-700" />
                    <div className="absolute inset-x-0 top-1/2 h-px bg-electric/40" style={{ width: `${(flight.progress || 0) * 100}%` }} />
                    {flight.progress > 0 && flight.progress < 1 && (
                        <div
                            className="absolute top-1/2 -translate-y-1/2 text-sm transition-all duration-1000"
                            style={{ left: `${(flight.progress || 0) * 100}%`, transform: 'translate(-50%, -50%)' }}
                        >
                            ✈️
                        </div>
                    )}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-electric border-2 border-navy" />
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-600 border-2 border-navy" />
                </div>

                <div className="text-center flex-shrink-0">
                    <div className="mono-value text-white text-lg font-bold">{flight.destination}</div>
                    <div className="text-[10px] text-slate-500 truncate max-w-[80px]">{dest.city}</div>
                    <div className="mono-value text-xs text-slate-400 mt-0.5">{formatTime(arrTime)}</div>
                </div>
            </div>

            {/* Delay bar */}
            {flight.delayMinutes > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-800/50">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-amber-400">⚠️</span>
                        <span className="text-amber-400 font-medium">+{flight.delayMinutes} min delay</span>
                        {flight.newGate && (
                            <span className="text-red-400 ml-auto">Gate → {flight.newGate}</span>
                        )}
                    </div>
                </div>
            )}
        </button>
    );
}
