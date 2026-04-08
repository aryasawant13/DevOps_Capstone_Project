// ═══════════════════════════════════════════════════════════════
// CLAUDE BRAIN MODULE — Flight Data Engine
// Core backend logic: search, normalize, delay reasoning
// ═══════════════════════════════════════════════════════════════

import { flights, airlines, airports, weatherData } from '@/data/mock-flights';

/**
 * Search flights by query (flight number or route)
 */
export function searchFlights(query) {
    if (!query || query.trim().length === 0) return flights.map(enrichFlight);

    const q = query.toUpperCase().replace(/\s+/g, '');

    return flights.filter(f => {
        const fNum = f.flightNumber.replace(/\s+/g, '').toUpperCase();
        const route = `${f.origin}${f.destination}`.toUpperCase();
        const routeAlt = `${airports[f.origin]?.city || ''}${airports[f.destination]?.city || ''}`.toUpperCase().replace(/\s+/g, '');

        return fNum.includes(q) ||
            route.includes(q) ||
            routeAlt.includes(q) ||
            f.airlineCode.toUpperCase().includes(q) ||
            airlines[f.airlineCode]?.name.toUpperCase().replace(/\s+/g, '').includes(q);
    }).map(enrichFlight);
}

/**
 * Get a single flight by ID with all enriched data
 */
export function getFlightById(id) {
    const flight = flights.find(f => f.id === id);
    if (!flight) return null;
    return enrichFlight(flight);
}

/**
 * Enrich a raw flight with airline, airport, and weather data
 */
function enrichFlight(flight) {
    const airline = airlines[flight.airlineCode] || {};
    const originAirport = airports[flight.origin] || {};
    const destAirport = airports[flight.destination] || {};
    const originWeather = weatherData[flight.origin] || {};
    const destWeather = weatherData[flight.destination] || {};

    return {
        ...flight,
        airline: {
            code: airline.code,
            name: airline.name,
            color: airline.color,
            logoEmoji: airline.logoEmoji,
        },
        originAirport: { ...originAirport, weather: originWeather },
        destAirport: { ...destAirport, weather: destWeather },
        statusText: getStatusText(flight.status),
        statusColor: getStatusColor(flight.status),
        delayExplanation: getDelayExplanation(flight),
        notifications: generateNotifications(flight),
        position: calculatePosition(flight),
    };
}

/**
 * Calculate current aircraft position along the great-circle route
 */
function calculatePosition(flight) {
    if (flight.progress <= 0 || flight.progress > 1) {
        const apt = flight.progress >= 1 ? airports[flight.destination] : airports[flight.origin];
        return { lat: apt?.lat || 0, lng: apt?.lng || 0 };
    }

    const orig = airports[flight.origin];
    const dest = airports[flight.destination];
    if (!orig || !dest) return { lat: 0, lng: 0 };

    // Great-circle interpolation
    const lat = orig.lat + (dest.lat - orig.lat) * flight.progress;
    const lng = orig.lng + (dest.lng - orig.lng) * flight.progress;

    return { lat, lng };
}

function getStatusText(status) {
    const map = {
        on_time: 'On Time',
        delayed: 'Delayed',
        cancelled: 'Cancelled',
        boarding: 'Boarding',
        landed: 'Landed',
        in_air: 'In Flight',
        diverted: 'Diverted',
    };
    return map[status] || status;
}

function getStatusColor(status) {
    const map = {
        on_time: 'green',
        delayed: 'amber',
        cancelled: 'red',
        boarding: 'blue',
        landed: 'gray',
        in_air: 'green',
        diverted: 'red',
    };
    return map[status] || 'gray';
}

// ═══════════════════════════════════════════════════════════════
// MISTRAL MODULE — Delay Explanations & Alert Copy
// In production, Mistral generates these via NLP
// ═══════════════════════════════════════════════════════════════

const delayReasons = {
    late_aircraft: 'Late arrival of incoming aircraft',
    weather: 'Adverse weather conditions at airport',
    technical: 'Technical issue requiring maintenance check',
    crew: 'Crew scheduling delay',
    atc: 'Air traffic control restrictions',
    airport: 'Airport operational constraints',
    security: 'Security-related hold',
};

function getDelayExplanation(flight) {
    if (!flight.delayMinutes || flight.delayMinutes === 0) return null;

    const reason = delayReasons[flight.delayReason] || 'Operational reasons';
    const airline = airlines[flight.airlineCode]?.name || flight.airlineCode;

    return `Your flight ${flight.flightNumber} is delayed by ${flight.delayMinutes} minutes. Reason: ${reason}. ${airline} apologises for the inconvenience.`;
}

function generateNotifications(flight) {
    const notifs = [];
    const now = new Date();

    if (flight.delayMinutes >= 30) {
        notifs.push({
            id: `${flight.id}-delay`,
            type: 'delay',
            title: 'Flight Delayed',
            message: `${flight.flightNumber} delayed by ${flight.delayMinutes}min — ${delayReasons[flight.delayReason] || 'Operational reasons'}.`,
            time: new Date(now - 15 * 60000).toISOString(),
            severity: flight.delayMinutes >= 60 ? 'high' : 'medium',
        });
    }

    if (flight.delayMinutes >= 120) {
        notifs.push({
            id: `${flight.id}-tip`,
            type: 'travel_tip',
            title: 'Travel Tip',
            message: `Long wait ahead. Visit the lounge or grab a meal. Check gate displays for updates on ${flight.flightNumber}.`,
            time: new Date(now - 10 * 60000).toISOString(),
            severity: 'low',
        });
    }

    if (flight.newGate) {
        notifs.push({
            id: `${flight.id}-gate`,
            type: 'gate_change',
            title: 'Gate Change',
            message: `${flight.flightNumber} gate changed from ${flight.gate} to ${flight.newGate}. Please proceed to new gate.`,
            time: new Date(now - 5 * 60000).toISOString(),
            severity: 'high',
        });
    }

    if (flight.status === 'boarding') {
        notifs.push({
            id: `${flight.id}-boarding`,
            type: 'boarding',
            title: 'Boarding Started',
            message: `${flight.flightNumber} is now boarding at gate ${flight.gate}. Please proceed to the gate immediately.`,
            time: new Date(now - 2 * 60000).toISOString(),
            severity: 'high',
        });
    }

    if (flight.status === 'cancelled') {
        notifs.push({
            id: `${flight.id}-cancel`,
            type: 'cancellation',
            title: 'Flight Cancelled',
            message: `${flight.flightNumber} has been cancelled due to ${delayReasons[flight.delayReason] || 'operational reasons'}. Please contact the airline.`,
            time: new Date(now - 30 * 60000).toISOString(),
            severity: 'critical',
        });
    }

    return notifs;
}

export { airlines, airports, weatherData, delayReasons };
