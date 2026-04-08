'use client';
import { useState, useEffect } from 'react';

export default function CountdownTimer({ targetTime, label = 'Departure in' }) {
    const [timeLeft, setTimeLeft] = useState(getTimeLeft(targetTime));

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(getTimeLeft(targetTime));
        }, 1000);
        return () => clearInterval(timer);
    }, [targetTime]);

    if (!targetTime) return null;

    const isPast = timeLeft.total <= 0;

    return (
        <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">{label}</span>
            <div className="flex items-center gap-1">
                {isPast ? (
                    <span className="mono-value text-slate-400 text-sm">— —</span>
                ) : (
                    <>
                        <TimeBlock value={timeLeft.hours} unit="h" />
                        <span className="text-electric/50 text-lg font-light animate-pulse">:</span>
                        <TimeBlock value={timeLeft.minutes} unit="m" />
                        <span className="text-electric/50 text-lg font-light animate-pulse">:</span>
                        <TimeBlock value={timeLeft.seconds} unit="s" />
                    </>
                )}
            </div>
        </div>
    );
}

function TimeBlock({ value, unit }) {
    return (
        <div className="flex flex-col items-center">
            <span className="mono-value text-xl font-bold text-white tabular-nums">
                {String(value).padStart(2, '0')}
            </span>
            <span className="text-[9px] uppercase tracking-widest text-slate-500">{unit}</span>
        </div>
    );
}

function getTimeLeft(target) {
    const diff = new Date(target) - new Date();
    if (diff <= 0) return { total: 0, hours: 0, minutes: 0, seconds: 0 };

    return {
        total: diff,
        hours: Math.floor(diff / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
    };
}
