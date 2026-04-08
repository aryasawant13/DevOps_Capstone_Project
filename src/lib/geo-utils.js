// ═══════════════════════════════════════════════════════════════
// GPT-4o MODULE — Geospatial Utilities
// Great-circle paths, bearing calculations, arc generation
// ═══════════════════════════════════════════════════════════════

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Generate great-circle path points between two coordinates
 */
export function generateGreatCirclePath(from, to, numPoints = 100) {
    const lat1 = from.lat * DEG_TO_RAD;
    const lng1 = from.lng * DEG_TO_RAD;
    const lat2 = to.lat * DEG_TO_RAD;
    const lng2 = to.lng * DEG_TO_RAD;

    const d = 2 * Math.asin(
        Math.sqrt(
            Math.pow(Math.sin((lat2 - lat1) / 2), 2) +
            Math.cos(lat1) * Math.cos(lat2) * Math.pow(Math.sin((lng2 - lng1) / 2), 2)
        )
    );

    const points = [];
    for (let i = 0; i <= numPoints; i++) {
        const f = i / numPoints;
        const A = Math.sin((1 - f) * d) / Math.sin(d);
        const B = Math.sin(f * d) / Math.sin(d);

        const x = A * Math.cos(lat1) * Math.cos(lng1) + B * Math.cos(lat2) * Math.cos(lng2);
        const y = A * Math.cos(lat1) * Math.sin(lng1) + B * Math.cos(lat2) * Math.sin(lng2);
        const z = A * Math.sin(lat1) + B * Math.sin(lat2);

        const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * RAD_TO_DEG;
        const lng = Math.atan2(y, x) * RAD_TO_DEG;

        points.push([lat, lng]);
    }

    return points;
}

/**
 * Calculate bearing between two points
 */
export function calculateBearing(from, to) {
    const lat1 = from.lat * DEG_TO_RAD;
    const lat2 = to.lat * DEG_TO_RAD;
    const dLng = (to.lng - from.lng) * DEG_TO_RAD;

    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

    return (Math.atan2(y, x) * RAD_TO_DEG + 360) % 360;
}

/**
 * Calculate distance between two points in km
 */
export function calculateDistance(from, to) {
    const R = 6371; // Earth radius in km
    const dLat = (to.lat - from.lat) * DEG_TO_RAD;
    const dLng = (to.lng - from.lng) * DEG_TO_RAD;

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(from.lat * DEG_TO_RAD) * Math.cos(to.lat * DEG_TO_RAD) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Get a point along the great-circle path at a given fraction (0-1)
 */
export function interpolatePosition(from, to, fraction) {
    const path = generateGreatCirclePath(from, to, 100);
    const idx = Math.min(Math.floor(fraction * 100), 99);
    return { lat: path[idx][0], lng: path[idx][1] };
}
