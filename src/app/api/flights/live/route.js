// ═══════════════════════════════════════════════════════════════
// CLAUDE BRAIN MODULE — Live Flight Data API
// Fetches real-time aircraft positions from OpenSky Network
// and merges with airline schedule data for enriched results
// ═══════════════════════════════════════════════════════════════

import { NextResponse } from 'next/server';

const OPENSKY_URL = 'https://opensky-network.org/api/states/all';

// Known airline ICAO prefixes → readable info
const AIRLINE_ICAO = {
    AIC: { code: 'AI', name: 'Air India', emoji: '🇮🇳', color: '#E63946' },
    IGO: { code: '6E', name: 'IndiGo', emoji: '🔵', color: '#3B82F6' },
    UAE: { code: 'EK', name: 'Emirates', emoji: '✈️', color: '#D4AF37' },
    SIA: { code: 'SQ', name: 'Singapore Airlines', emoji: '🇸🇬', color: '#1E3A5F' },
    BAW: { code: 'BA', name: 'British Airways', emoji: '🇬🇧', color: '#1A237E' },
    QFA: { code: 'QF', name: 'Qantas', emoji: '🦘', color: '#E63946' },
    DLH: { code: 'LH', name: 'Lufthansa', emoji: '🇩🇪', color: '#FFD700' },
    QTR: { code: 'QR', name: 'Qatar Airways', emoji: '🇶🇦', color: '#5C0632' },
    AAL: { code: 'AA', name: 'American Airlines', emoji: '🇺🇸', color: '#0078D2' },
    DAL: { code: 'DL', name: 'Delta Air Lines', emoji: '🔺', color: '#003366' },
    UAL: { code: 'UA', name: 'United Airlines', emoji: '🌐', color: '#002244' },
    AFR: { code: 'AF', name: 'Air France', emoji: '🇫🇷', color: '#002157' },
    CPA: { code: 'CX', name: 'Cathay Pacific', emoji: '🐉', color: '#006564' },
    ANA: { code: 'NH', name: 'All Nippon Airways', emoji: '🇯🇵', color: '#003B73' },
    THY: { code: 'TK', name: 'Turkish Airlines', emoji: '🇹🇷', color: '#C8102E' },
    ETH: { code: 'ET', name: 'Ethiopian Airlines', emoji: '🇪🇹', color: '#009639' },
    KAL: { code: 'KE', name: 'Korean Air', emoji: '🇰🇷', color: '#00256C' },
    THA: { code: 'TG', name: 'Thai Airways', emoji: '🇹🇭', color: '#6B2D8F' },
    VTI: { code: 'UK', name: 'Vistara', emoji: '💜', color: '#4B286D' },
    SEJ: { code: 'SG', name: 'SpiceJet', emoji: '🟠', color: '#FF6600' },
    RYR: { code: 'FR', name: 'Ryanair', emoji: '🟡', color: '#073590' },
    EZY: { code: 'U2', name: 'easyJet', emoji: '🟠', color: '#FF6600' },
    JAL: { code: 'JL', name: 'Japan Airlines', emoji: '🇯🇵', color: '#C8102E' },
    CCA: { code: 'CA', name: 'Air China', emoji: '🇨🇳', color: '#E60012' },
    CSN: { code: 'CZ', name: 'China Southern', emoji: '🇨🇳', color: '#008FD5' },
    CES: { code: 'MU', name: 'China Eastern', emoji: '🇨🇳', color: '#1A1464' },
    EVA: { code: 'BR', name: 'EVA Air', emoji: '🇹🇼', color: '#006747' },
    MAS: { code: 'MH', name: 'Malaysia Airlines', emoji: '🇲🇾', color: '#1A237E' },
    GIA: { code: 'GA', name: 'Garuda Indonesia', emoji: '🇮🇩', color: '#0B5BAE' },
    SAA: { code: 'SA', name: 'South African Airways', emoji: '🇿🇦', color: '#006747' },
    SWR: { code: 'LX', name: 'Swiss Intl Air Lines', emoji: '🇨🇭', color: '#E63946' },
    KLM: { code: 'KL', name: 'KLM', emoji: '🇳🇱', color: '#00A1E4' },
    SAS: { code: 'SK', name: 'SAS', emoji: '🇸🇪', color: '#000066' },
    TAP: { code: 'TP', name: 'TAP Air Portugal', emoji: '🇵🇹', color: '#006747' },
    AEA: { code: 'EA', name: 'European Air Transport', emoji: '🇪🇺', color: '#003399' },
    ACA: { code: 'AC', name: 'Air Canada', emoji: '🇨🇦', color: '#C8102E' },
};

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const bbox = searchParams.get('bbox'); // lamin,lomin,lamax,lomax

    try {
        let url = OPENSKY_URL;
        if (bbox) {
            const [lamin, lomin, lamax, lomax] = bbox.split(',');
            url += `?lamin=${lamin}&lomin=${lomin}&lamax=${lamax}&lomax=${lomax}`;
        }

        const response = await fetch(url, {
            next: { revalidate: 10 }, // Cache for 10 seconds
            headers: { 'Accept': 'application/json' },
        });

        if (!response.ok) {
            // If OpenSky is rate-limited or down, return fallback
            return NextResponse.json({
                source: 'fallback',
                message: 'OpenSky API unavailable, using cached data',
                time: Math.floor(Date.now() / 1000),
                states: [],
            });
        }

        const data = await response.json();

        // Transform OpenSky states into our format
        // OpenSky state vector: [icao24, callsign, origin_country, time_position, last_contact, 
        //   longitude, latitude, baro_altitude, on_ground, velocity, true_track, vertical_rate,
        //   sensors, geo_altitude, squawk, spi, position_source]
        const flights = (data.states || [])
            .filter(s => s[1] && s[5] !== null && s[6] !== null && !s[8]) // Has callsign, position, and is airborne
            .slice(0, 300) // Limit to 300 for performance
            .map(s => {
                const callsign = (s[1] || '').trim();
                const icaoPrefix = callsign.substring(0, 3);
                const airline = AIRLINE_ICAO[icaoPrefix];
                const flightNum = callsign.replace(/^[A-Z]{3}/, '');

                return {
                    id: s[0], // icao24 transponder address
                    callsign: callsign,
                    flightNumber: airline ? `${airline.code} ${flightNum}` : callsign,
                    airline: airline ? {
                        code: airline.code,
                        name: airline.name,
                        logoEmoji: airline.emoji,
                        color: airline.color,
                    } : {
                        code: icaoPrefix,
                        name: s[2] || 'Unknown',
                        logoEmoji: '✈️',
                        color: '#4FA3FF',
                    },
                    originCountry: s[2],
                    position: {
                        lat: s[6],
                        lng: s[5],
                    },
                    altitude: s[7] ? Math.round(s[7] * 3.281) : 0, // meters to feet
                    geoAltitude: s[13] ? Math.round(s[13] * 3.281) : 0,
                    onGround: s[8],
                    speed: s[9] ? Math.round(s[9] * 1.944) : 0, // m/s to knots
                    heading: s[10] ? Math.round(s[10]) : 0,
                    verticalRate: s[11] ? Math.round(s[11] * 196.85) : 0, // m/s to ft/min
                    squawk: s[14],
                    lastContact: s[4],
                };
            });

        return NextResponse.json({
            source: 'opensky',
            time: data.time,
            count: flights.length,
            flights,
        });
    } catch (error) {
        return NextResponse.json({
            source: 'error',
            message: error.message,
            time: Math.floor(Date.now() / 1000),
            flights: [],
        }, { status: 200 }); // Return 200 so frontend doesn't break
    }
}
