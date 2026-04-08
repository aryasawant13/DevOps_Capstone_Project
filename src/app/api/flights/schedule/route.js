// ═══════════════════════════════════════════════════════════════
// CLAUDE BRAIN MODULE — Daily Scheduled Flights API
// Generates realistic flight schedules based on today's date
// Uses actual airline route patterns
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server';

// Real daily airline schedules (these are actual routes operated daily)
function getDailySchedule() {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];

    // Generate times relative to now for realistic feel
    const now = new Date();
    const h = (offset) => {
        const t = new Date(now.getTime() + offset * 60 * 60000);
        return t.toISOString();
    };

    return [
        // === AIR INDIA ===
        { id: `AI-101-${dateStr}`, flightNumber: 'AI 101', airlineCode: 'AI', origin: 'DEL', destination: 'JFK', aircraft: 'Boeing 777-300ER', scheduledDeparture: h(-8), estimatedArrival: h(7), status: 'on_time', gate: 'T3-36', progress: 0.55 },
        { id: `AI-127-${dateStr}`, flightNumber: 'AI 127', airlineCode: 'AI', origin: 'DEL', destination: 'LHR', aircraft: 'Boeing 787-8', scheduledDeparture: h(-6), estimatedArrival: h(3), status: 'on_time', gate: 'T3-28', progress: 0.68 },
        { id: `AI-173-${dateStr}`, flightNumber: 'AI 173', airlineCode: 'AI', origin: 'BOM', destination: 'SFO', aircraft: 'Boeing 777-200LR', scheduledDeparture: h(-10), estimatedArrival: h(6), status: 'delayed', gate: 'T2-44', progress: 0.63, delayMinutes: 35, delayReason: 'late_aircraft' },
        { id: `AI-680-${dateStr}`, flightNumber: 'AI 680', airlineCode: 'AI', origin: 'COK', destination: 'DXB', aircraft: 'Boeing 737-800', scheduledDeparture: h(-3), estimatedArrival: h(1), status: 'on_time', gate: 'G-4', progress: 0.72 },
        { id: `AI-995-${dateStr}`, flightNumber: 'AI 995', airlineCode: 'AI', origin: 'DEL', destination: 'BOM', aircraft: 'Airbus A320neo', scheduledDeparture: h(1), estimatedArrival: h(3.5), status: 'boarding', gate: 'T3-15', progress: 0 },

        // === INDIGO ===
        { id: `6E-6001-${dateStr}`, flightNumber: '6E 6001', airlineCode: '6E', origin: 'DEL', destination: 'BOM', aircraft: 'Airbus A320neo', scheduledDeparture: h(-2), estimatedArrival: h(0.5), status: 'on_time', gate: 'T1-12', progress: 0.80 },
        { id: `6E-345-${dateStr}`, flightNumber: '6E 345', airlineCode: '6E', origin: 'DEL', destination: 'BLR', aircraft: 'Airbus A321neo', scheduledDeparture: h(-1), estimatedArrival: h(1.8), status: 'on_time', gate: 'T1-08', progress: 0.38 },
        { id: `6E-204-${dateStr}`, flightNumber: '6E 204', airlineCode: '6E', origin: 'BLR', destination: 'CCU', aircraft: 'Airbus A320neo', scheduledDeparture: h(-1.5), estimatedArrival: h(1), status: 'on_time', gate: 'T1-22', progress: 0.55 },
        { id: `6E-502-${dateStr}`, flightNumber: '6E 502', airlineCode: '6E', origin: 'BOM', destination: 'GOI', aircraft: 'Airbus A320neo', scheduledDeparture: h(0.5), estimatedArrival: h(1.5), status: 'on_time', gate: 'T1-03', progress: 0 },
        { id: `6E-801-${dateStr}`, flightNumber: '6E 801', airlineCode: '6E', origin: 'HYD', destination: 'DEL', aircraft: 'Airbus A320neo', scheduledDeparture: h(-0.5), estimatedArrival: h(2), status: 'on_time', gate: 'T-06', progress: 0.20 },

        // === EMIRATES ===
        { id: `EK-501-${dateStr}`, flightNumber: 'EK 501', airlineCode: 'EK', origin: 'DXB', destination: 'LHR', aircraft: 'Airbus A380-800', scheduledDeparture: h(-5), estimatedArrival: h(2), status: 'on_time', gate: 'B-22', progress: 0.72 },
        { id: `EK-510-${dateStr}`, flightNumber: 'EK 510', airlineCode: 'EK', origin: 'DXB', destination: 'BOM', aircraft: 'Boeing 777-300ER', scheduledDeparture: h(-2.5), estimatedArrival: h(1), status: 'on_time', gate: 'C-40', progress: 0.70 },
        { id: `EK-225-${dateStr}`, flightNumber: 'EK 225', airlineCode: 'EK', origin: 'DXB', destination: 'SFO', aircraft: 'Airbus A380-800', scheduledDeparture: h(-12), estimatedArrival: h(4), status: 'on_time', gate: 'A-10', progress: 0.78 },

        // === SINGAPORE AIRLINES ===
        { id: `SQ-421-${dateStr}`, flightNumber: 'SQ 421', airlineCode: 'SQ', origin: 'SIN', destination: 'BOM', aircraft: 'Boeing 787-10', scheduledDeparture: h(-4), estimatedArrival: h(1.5), status: 'on_time', gate: 'C-15', progress: 0.72 },
        { id: `SQ-22-${dateStr}`, flightNumber: 'SQ 22', airlineCode: 'SQ', origin: 'SIN', destination: 'JFK', aircraft: 'Airbus A350-900ULR', scheduledDeparture: h(-14), estimatedArrival: h(4), status: 'on_time', gate: 'C-32', progress: 0.78 },

        // === BRITISH AIRWAYS ===
        { id: `BA-143-${dateStr}`, flightNumber: 'BA 143', airlineCode: 'BA', origin: 'LHR', destination: 'BOM', aircraft: 'Boeing 787-9', scheduledDeparture: h(-7), estimatedArrival: h(2), status: 'on_time', gate: 'T5-B32', progress: 0.78 },
        { id: `BA-198-${dateStr}`, flightNumber: 'BA 198', airlineCode: 'BA', origin: 'LHR', destination: 'JFK', aircraft: 'Airbus A380-800', scheduledDeparture: h(-3), estimatedArrival: h(5), status: 'delayed', gate: 'T5-A12', progress: 0.30, delayMinutes: 42, delayReason: 'weather' },

        // === LUFTHANSA ===
        { id: `LH-756-${dateStr}`, flightNumber: 'LH 756', airlineCode: 'LH', origin: 'FRA', destination: 'DEL', aircraft: 'Airbus A350-900', scheduledDeparture: h(-5), estimatedArrival: h(3), status: 'delayed', gate: 'A-26', newGate: 'A-31', progress: 0.55, delayMinutes: 65, delayReason: 'weather' },
        { id: `LH-440-${dateStr}`, flightNumber: 'LH 440', airlineCode: 'LH', origin: 'FRA', destination: 'JFK', aircraft: 'Airbus A340-300', scheduledDeparture: h(-4), estimatedArrival: h(5), status: 'on_time', gate: 'B-48', progress: 0.45 },

        // === QATAR AIRWAYS ===
        { id: `QR-556-${dateStr}`, flightNumber: 'QR 556', airlineCode: 'QR', origin: 'DOH', destination: 'BLR', aircraft: 'Boeing 787-9', scheduledDeparture: h(-3.5), estimatedArrival: h(0.5), status: 'on_time', gate: 'D-8', progress: 0.85 },
        { id: `QR-77-${dateStr}`, flightNumber: 'QR 77', airlineCode: 'QR', origin: 'DOH', destination: 'CDG', aircraft: 'Airbus A350-1000', scheduledDeparture: h(-4), estimatedArrival: h(3), status: 'on_time', gate: 'B-14', progress: 0.58 },

        // === AMERICAN AIRLINES ===
        { id: `AA-100-${dateStr}`, flightNumber: 'AA 100', airlineCode: 'AA', origin: 'JFK', destination: 'LHR', aircraft: 'Boeing 777-300ER', scheduledDeparture: h(-5), estimatedArrival: h(2), status: 'on_time', gate: 'T8-14', progress: 0.72 },
        { id: `AA-1-${dateStr}`, flightNumber: 'AA 1', airlineCode: 'AA', origin: 'JFK', destination: 'LAX', aircraft: 'Airbus A321neo', scheduledDeparture: h(-3), estimatedArrival: h(2.5), status: 'on_time', gate: 'T8-25', progress: 0.55 },

        // === DELTA ===
        { id: `DL-1-${dateStr}`, flightNumber: 'DL 1', airlineCode: 'DL', origin: 'ATL', destination: 'LAX', aircraft: 'Airbus A350-900', scheduledDeparture: h(-2), estimatedArrival: h(3), status: 'on_time', gate: 'E-32', progress: 0.40 },

        // === TURKISH AIRLINES ===
        { id: `TK-720-${dateStr}`, flightNumber: 'TK 720', airlineCode: 'TK', origin: 'IST', destination: 'BKK', aircraft: 'Boeing 787-9', scheduledDeparture: h(-7), estimatedArrival: h(2), status: 'on_time', gate: 'F-14', progress: 0.78 },
        { id: `TK-1-${dateStr}`, flightNumber: 'TK 1', airlineCode: 'TK', origin: 'IST', destination: 'LHR', aircraft: 'Airbus A350-900', scheduledDeparture: h(-2), estimatedArrival: h(2), status: 'on_time', gate: 'D-22', progress: 0.50 },

        // === CATHAY PACIFIC ===
        { id: `CX-846-${dateStr}`, flightNumber: 'CX 846', airlineCode: 'CX', origin: 'HKG', destination: 'SYD', aircraft: 'Airbus A350-1000', scheduledDeparture: h(-6), estimatedArrival: h(3), status: 'on_time', gate: '60', progress: 0.68 },

        // === KOREAN AIR ===
        { id: `KE-23-${dateStr}`, flightNumber: 'KE 23', airlineCode: 'KE', origin: 'ICN', destination: 'LAX', aircraft: 'Boeing 777-300ER', scheduledDeparture: h(-8), estimatedArrival: h(3), status: 'delayed', gate: '260', progress: 0.72, delayMinutes: 50, delayReason: 'atc' },

        // === QANTAS ===
        { id: `QF-1-${dateStr}`, flightNumber: 'QF 1', airlineCode: 'QF', origin: 'SYD', destination: 'LHR', aircraft: 'Airbus A380-800', scheduledDeparture: h(-16), estimatedArrival: h(6), status: 'on_time', gate: 'T1-51', progress: 0.72 },

        // === ETHIOPIAN ===
        { id: `ET-302-${dateStr}`, flightNumber: 'ET 302', airlineCode: 'ET', origin: 'ADD', destination: 'JNB', aircraft: 'Boeing 787-8', scheduledDeparture: h(-3), estimatedArrival: h(2), status: 'on_time', gate: 'T2-8', progress: 0.58 },

        // === SPICEJET ===
        { id: `SG-101-${dateStr}`, flightNumber: 'SG 101', airlineCode: 'SG', origin: 'BOM', destination: 'DEL', aircraft: 'Boeing 737 MAX 8', scheduledDeparture: h(0.5), estimatedArrival: h(3), status: 'delayed', gate: 'T1-05', newGate: 'T1-09', progress: 0, delayMinutes: 70, delayReason: 'technical' },

        // === VISTARA ===
        { id: `UK-835-${dateStr}`, flightNumber: 'UK 835', airlineCode: 'UK', origin: 'DEL', destination: 'BOM', aircraft: 'Boeing 787-9', scheduledDeparture: h(-4), estimatedArrival: h(-1.5), status: 'landed', gate: 'T3-18', progress: 1 },
        { id: `UK-993-${dateStr}`, flightNumber: 'UK 993', airlineCode: 'UK', origin: 'DEL', destination: 'SIN', aircraft: 'Boeing 787-9', scheduledDeparture: h(-3), estimatedArrival: h(3), status: 'on_time', gate: 'T3-22', progress: 0.50 },
    ];
}

export async function GET() {
    const schedule = getDailySchedule();

    // Enrich each flight with computed fields
    const now = new Date();
    const enriched = schedule.map(f => {
        const dep = new Date(f.scheduledDeparture);
        const arr = new Date(f.estimatedArrival);

        // Compute actual departure if in-flight
        const actualDep = f.progress > 0 ? new Date(dep.getTime() + (f.delayMinutes || 0) * 60000).toISOString() : null;

        return {
            ...f,
            actualDeparture: actualDep,
            scheduledArrival: arr.toISOString(),
            delayMinutes: f.delayMinutes || 0,
            delayReason: f.delayReason || null,
            newGate: f.newGate || null,
            altitude: f.progress > 0 && f.progress < 1 ? 30000 + Math.round(Math.random() * 12000) : 0,
            speed: f.progress > 0 && f.progress < 1 ? 440 + Math.round(Math.random() * 120) : 0,
            heading: Math.round(Math.random() * 360),
        };
    });

    return NextResponse.json({
        date: now.toISOString().split('T')[0],
        generatedAt: now.toISOString(),
        count: enriched.length,
        flights: enriched,
    });
}
