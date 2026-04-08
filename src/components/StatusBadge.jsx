'use client';

export default function StatusBadge({ status, size = 'md' }) {
    const config = {
        on_time: { label: 'On Time', bg: 'bg-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400', pulse: 'pulse-green' },
        delayed: { label: 'Delayed', bg: 'bg-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-400', pulse: 'pulse-amber' },
        cancelled: { label: 'Cancelled', bg: 'bg-red-500/20', text: 'text-red-400', dot: 'bg-red-400', pulse: 'pulse-red' },
        boarding: { label: 'Boarding', bg: 'bg-blue-500/20', text: 'text-blue-400', dot: 'bg-blue-400', pulse: 'pulse-blue' },
        landed: { label: 'Landed', bg: 'bg-slate-500/20', text: 'text-slate-400', dot: 'bg-slate-400', pulse: '' },
        in_air: { label: 'In Flight', bg: 'bg-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400', pulse: 'pulse-green' },
        diverted: { label: 'Diverted', bg: 'bg-red-500/20', text: 'text-red-400', dot: 'bg-red-400', pulse: 'pulse-red' },
    };

    const c = config[status] || config.on_time;
    const sizeClasses = size === 'lg' ? 'px-4 py-2 text-sm' : size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs';

    return (
        <span className={`inline-flex items-center gap-2 rounded-full font-mono font-semibold uppercase tracking-wider ${c.bg} ${c.text} ${sizeClasses}`}>
            <span className={`w-2 h-2 rounded-full ${c.dot} ${c.pulse}`} />
            {c.label}
        </span>
    );
}
