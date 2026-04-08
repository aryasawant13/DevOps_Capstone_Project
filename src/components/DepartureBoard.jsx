'use client';
import { useState, useMemo } from 'react';
import StatusBadge from './StatusBadge';

export default function DepartureBoard({ flights, onSelectFlight }) {
    const [sortKey, setSortKey] = useState('departure');
    const [sortDir, setSortDir] = useState('asc');

    const handleSort = (key) => {
        if (sortKey === key) {
            setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDir('asc');
        }
    };

    const sorted = useMemo(() => {
        const arr = [...(flights || [])];
        arr.sort((a, b) => {
            let va, vb;
            switch (sortKey) {
                case 'flight': va = a.flightNumber; vb = b.flightNumber; break;
                case 'origin': va = a.origin; vb = b.origin; break;
                case 'destination': va = a.destination; vb = b.destination; break;
                case 'departure': va = a.scheduledDeparture || ''; vb = b.scheduledDeparture || ''; break;
                case 'status': va = a.status; vb = b.status; break;
                default: va = ''; vb = '';
            }
            if (va < vb) return sortDir === 'asc' ? -1 : 1;
            if (va > vb) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });
        return arr;
    }, [flights, sortKey, sortDir]);

    const formatTime = (iso) => {
        if (!iso) return '--:--';
        return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    const SortIcon = ({ active, dir }) => (
        <span className={`ml-1 text-[10px] ${active ? 'text-electric' : 'text-slate-600'}`}>
            {active ? (dir === 'asc' ? '▲' : '▼') : '⇅'}
        </span>
    );

    return (
        <div className="glass-card overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-800/50 flex items-center justify-between">
                <h3 className="text-sm font-sora font-semibold text-white">Departure Board</h3>
                <span className="mono-value text-[10px] text-slate-500">{flights?.length || 0} flights</span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-xs">
                    <thead>
                        <tr className="border-b border-slate-800/30">
                            {[
                                { key: 'flight', label: 'Flight' },
                                { key: 'origin', label: 'Origin' },
                                { key: 'destination', label: 'Dest' },
                                { key: 'departure', label: 'Dep' },
                                { key: 'status', label: 'Status' },
                            ].map(col => (
                                <th
                                    key={col.key}
                                    onClick={() => handleSort(col.key)}
                                    className="px-4 py-2.5 text-left text-[10px] uppercase tracking-widest text-slate-500 cursor-pointer hover:text-slate-300 transition-colors select-none"
                                >
                                    {col.label}
                                    <SortIcon active={sortKey === col.key} dir={sortDir} />
                                </th>
                            ))}
                            <th className="px-4 py-2.5 text-left text-[10px] uppercase tracking-widest text-slate-500">Gate</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((flight) => (
                            <tr
                                key={flight.id}
                                onClick={() => onSelectFlight?.(flight)}
                                className="border-b border-slate-800/20 hover:bg-surface-50/30 cursor-pointer transition-colors group"
                            >
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-base">{flight.airline?.logoEmoji}</span>
                                        <span className="mono-value text-white font-semibold">{flight.flightNumber}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <span className="mono-value text-white font-semibold">{flight.origin}</span>
                                    <span className="text-slate-500 ml-1 hidden lg:inline">{flight.originAirport?.city}</span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className="mono-value text-white font-semibold">{flight.destination}</span>
                                    <span className="text-slate-500 ml-1 hidden lg:inline">{flight.destAirport?.city}</span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className="mono-value text-slate-300">{formatTime(flight.scheduledDeparture)}</span>
                                    {flight.delayMinutes > 0 && (
                                        <span className="text-amber-400 ml-1">+{flight.delayMinutes}m</span>
                                    )}
                                </td>
                                <td className="px-4 py-3">
                                    <StatusBadge status={flight.status} size="sm" />
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`mono-value ${flight.newGate ? 'text-red-400 line-through' : 'text-slate-400'}`}>
                                        {flight.gate}
                                    </span>
                                    {flight.newGate && (
                                        <span className="mono-value text-red-400 ml-1">{flight.newGate}</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
