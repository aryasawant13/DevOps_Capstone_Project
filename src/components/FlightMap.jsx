'use client';
import { useEffect, useRef, useState } from 'react';
import { generateGreatCirclePath, interpolatePosition } from '@/lib/geo-utils';
import { airports as allAirports, weatherData } from '@/data/mock-flights';

const TILE_URLS = {
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    light: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
};

export default function FlightMap({ flight, allFlights, liveFlights = [] }) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const layersRef = useRef([]);
    const tileLayerRef = useRef(null);
    const [mapReady, setMapReady] = useState(false);
    const [mapTheme, setMapTheme] = useState('dark');

    const isDark = mapTheme === 'dark';
    const colors = {
        labelBg: isDark ? 'rgba(10,15,30,0.95)' : 'rgba(255,255,255,0.95)',
        labelText: isDark ? '#4FA3FF' : '#1D4ED8',
        labelBorder: isDark ? 'rgba(79,163,255,0.3)' : 'rgba(29,78,216,0.3)',
        labelAmber: isDark ? '#F5A623' : '#D97706',
        labelAmberBorder: isDark ? 'rgba(245,166,35,0.3)' : 'rgba(217,119,6,0.3)',
        markerBorder: isDark ? '#0A0F1E' : '#FFFFFF',
        popupBg: isDark ? '#1A2038' : '#FFFFFF',
        popupText: isDark ? '#E2E8F0' : '#1E293B',
        popupSub: isDark ? '#94A3B8' : '#64748B',
        popupAccent: isDark ? '#4FA3FF' : '#2563EB',
        popupBorder: isDark ? '#334155' : '#E2E8F0',
        routeDash: isDark ? '#334155' : '#94A3B8',
        overlayBg: isDark ? 'rgba(10,15,30,0.9)' : 'rgba(255,255,255,0.9)',
        overlayText: isDark ? '#94A3B8' : '#64748B',
        overlayValue: isDark ? '#FFFFFF' : '#0F172A',
    };

    // Initialize map
    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (mapInstanceRef.current) return;

        // Guard: if the DOM element already has a Leaflet map (React Strict Mode remount)
        if (mapRef.current && mapRef.current._leaflet_id) {
            return;
        }

        const initMap = async () => {
            const L = (await import('leaflet')).default;

            // Double-check after async import
            if (mapInstanceRef.current || !mapRef.current || mapRef.current._leaflet_id) return;

            const map = L.map(mapRef.current, {
                center: [25, 55],
                zoom: 3,
                zoomControl: true,
                attributionControl: false,
                minZoom: 2,
                maxZoom: 18,
                worldCopyJump: true,
            });

            const tileLayer = L.tileLayer(TILE_URLS[mapTheme], {
                maxZoom: 19,
                subdomains: 'abcd',
            }).addTo(map);
            tileLayerRef.current = tileLayer;

            map.zoomControl.setPosition('bottomleft');

            mapInstanceRef.current = map;
            setMapReady(true);
        };

        initMap();

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
                tileLayerRef.current = null;
                setMapReady(false);
            }
        };
    }, []);

    // Swap tile layer when theme changes
    useEffect(() => {
        if (!mapReady || !mapInstanceRef.current) return;
        const map = mapInstanceRef.current;

        const swapTiles = async () => {
            const L = (await import('leaflet')).default;
            if (tileLayerRef.current) {
                map.removeLayer(tileLayerRef.current);
            }
            const newTile = L.tileLayer(TILE_URLS[mapTheme], {
                maxZoom: 19,
                subdomains: 'abcd',
            }).addTo(map);
            tileLayerRef.current = newTile;
        };
        swapTiles();
    }, [mapTheme, mapReady]);

    // Update map when flight or flights change
    useEffect(() => {
        if (!mapReady || !mapInstanceRef.current) return;

        const updateMap = async () => {
            const L = (await import('leaflet')).default;
            const map = mapInstanceRef.current;

            // Clear previous layers (but not the tile layer)
            layersRef.current.forEach(layer => {
                try { map.removeLayer(layer); } catch (e) { }
            });
            layersRef.current = [];

            if (flight) {
                renderSelectedFlight(L, map, flight);
            } else {
                renderGlobalView(L, map, allFlights || [], liveFlights || []);
            }
        };

        updateMap();
    }, [flight, allFlights, liveFlights, mapReady, mapTheme]);

    function renderSelectedFlight(L, map, fl) {
        const orig = fl.originAirport;
        const dest = fl.destAirport;
        if (!orig?.lat || !dest?.lat) return;

        // Generate great-circle path
        const pathPoints = generateGreatCirclePath(
            { lat: orig.lat, lng: orig.lng },
            { lat: dest.lat, lng: dest.lng },
            80
        );

        // Full route line (dashed)
        const routeLine = L.polyline(pathPoints, {
            color: colors.routeDash,
            weight: 2,
            dashArray: '8, 8',
            opacity: 0.6,
        }).addTo(map);
        layersRef.current.push(routeLine);

        // Traveled portion (solid electric blue)
        if (fl.progress > 0) {
            const traveledIdx = Math.floor(fl.progress * pathPoints.length);
            const traveledPoints = pathPoints.slice(0, traveledIdx + 1);
            const traveledLine = L.polyline(traveledPoints, {
                color: '#4FA3FF',
                weight: 3,
                opacity: 0.9,
            }).addTo(map);
            layersRef.current.push(traveledLine);

            // Glow effect
            const glowLine = L.polyline(traveledPoints, {
                color: '#4FA3FF',
                weight: 8,
                opacity: 0.15,
            }).addTo(map);
            layersRef.current.push(glowLine);
        }

        // Origin airport marker
        const originIcon = L.divIcon({
            html: `<div style="display:flex;flex-direction:column;align-items:center;">
        <div style="background:${colors.labelText};width:14px;height:14px;border-radius:50%;border:3px solid ${colors.markerBorder};box-shadow:0 0 12px rgba(79,163,255,0.6);"></div>
        <div style="margin-top:4px;background:${colors.labelBg};padding:2px 8px;border-radius:6px;border:1px solid ${colors.labelBorder};font-family:JetBrains Mono,monospace;font-size:11px;color:${colors.labelText};font-weight:700;white-space:nowrap;">${orig.iata}</div>
      </div>`,
            className: '',
            iconSize: [60, 40],
            iconAnchor: [30, 7],
        });
        const originMarker = L.marker([orig.lat, orig.lng], { icon: originIcon })
            .bindPopup(makeAirportPopup(orig))
            .addTo(map);
        layersRef.current.push(originMarker);

        // Destination airport marker
        const destIcon = L.divIcon({
            html: `<div style="display:flex;flex-direction:column;align-items:center;">
        <div style="background:${colors.labelAmber};width:14px;height:14px;border-radius:50%;border:3px solid ${colors.markerBorder};box-shadow:0 0 12px rgba(245,166,35,0.6);"></div>
        <div style="margin-top:4px;background:${colors.labelBg};padding:2px 8px;border-radius:6px;border:1px solid ${colors.labelAmberBorder};font-family:JetBrains Mono,monospace;font-size:11px;color:${colors.labelAmber};font-weight:700;white-space:nowrap;">${dest.iata}</div>
      </div>`,
            className: '',
            iconSize: [60, 40],
            iconAnchor: [30, 7],
        });
        const destMarker = L.marker([dest.lat, dest.lng], { icon: destIcon })
            .bindPopup(makeAirportPopup(dest))
            .addTo(map);
        layersRef.current.push(destMarker);

        // Aircraft marker
        if (fl.progress > 0 && fl.progress < 1) {
            const pos = interpolatePosition(
                { lat: orig.lat, lng: orig.lng },
                { lat: dest.lat, lng: dest.lng },
                fl.progress
            );

            const planeIcon = L.divIcon({
                html: `<div style="position:relative;">
          <div style="font-size:28px;transform:rotate(${fl.heading || 0}deg);filter:drop-shadow(0 0 8px rgba(79,163,255,0.9));line-height:1;">✈️</div>
          <div style="position:absolute;top:-18px;left:50%;transform:translateX(-50%);background:${colors.labelBg};padding:1px 6px;border-radius:4px;border:1px solid ${colors.labelBorder};font-family:JetBrains Mono,monospace;font-size:9px;color:${colors.labelText};font-weight:600;white-space:nowrap;">${fl.flightNumber}</div>
        </div>`,
                className: '',
                iconSize: [32, 50],
                iconAnchor: [16, 30],
            });
            const planeMarker = L.marker([pos.lat, pos.lng], { icon: planeIcon, zIndexOffset: 1000 })
                .bindPopup(`<div style="font-family:JetBrains Mono,monospace;font-size:11px;line-height:1.6;color:${colors.popupText};">
          <b style="color:${colors.popupAccent};font-size:13px;">${fl.flightNumber}</b><br/>
          ${fl.airline?.name || ''}<br/>
          <span style="color:${colors.popupSub};">Alt:</span> ${fl.altitude?.toLocaleString()} ft<br/>
          <span style="color:${colors.popupSub};">Speed:</span> ${fl.speed} kts<br/>
          <span style="color:${colors.popupSub};">Heading:</span> ${fl.heading}°
        </div>`)
                .addTo(map);
            layersRef.current.push(planeMarker);
        }

        // Fit bounds
        map.fitBounds([[orig.lat, orig.lng], [dest.lat, dest.lng]], {
            padding: [80, 80],
            maxZoom: 7,
        });
    }

    function renderGlobalView(L, map, flights, liveData = []) {
        // === Render ALL airports ===
        const airportEntries = Object.values(allAirports);

        airportEntries.forEach(apt => {
            const isInternational = apt.type === 'international';
            const size = isInternational ? 8 : 5;
            const color = isInternational ? '#4FA3FF' : '#64748B';
            const opacity = isInternational ? 0.7 : 0.4;

            const icon = L.divIcon({
                html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;">
          <div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};opacity:${opacity};box-shadow:0 0 ${isInternational ? 6 : 3}px ${color}40;"></div>
        </div>`,
                className: '',
                iconSize: [size, size],
                iconAnchor: [size / 2, size / 2],
            });

            const weather = weatherData[apt.iata];
            const marker = L.marker([apt.lat, apt.lng], { icon })
                .bindPopup(makeAirportPopup({ ...apt, weather }))
                .addTo(map);
            layersRef.current.push(marker);
        });

        // === Render scheduled in-flight aircraft ===
        const inFlight = flights.filter(f => f.progress > 0 && f.progress < 1);

        inFlight.forEach(f => {
            if (!f.originAirport?.lat || !f.destAirport?.lat) return;

            const pos = interpolatePosition(
                { lat: f.originAirport.lat, lng: f.originAirport.lng },
                { lat: f.destAirport.lat, lng: f.destAirport.lng },
                f.progress
            );

            // Draw route line
            const pathPoints = generateGreatCirclePath(
                { lat: f.originAirport.lat, lng: f.originAirport.lng },
                { lat: f.destAirport.lat, lng: f.destAirport.lng },
                40
            );
            const routeLine = L.polyline(pathPoints, {
                color: '#4FA3FF',
                weight: 1,
                opacity: 0.15,
                dashArray: '4, 6',
            }).addTo(map);
            layersRef.current.push(routeLine);

            // Plane icon
            const statusColor = f.status === 'delayed' ? '#F5A623' : '#4FA3FF';
            const planeIcon = L.divIcon({
                html: `<div style="position:relative;cursor:pointer;">
          <div style="font-size:18px;transform:rotate(${f.heading || 0}deg);filter:drop-shadow(0 0 5px ${statusColor}80);line-height:1;">✈️</div>
          <div style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);background:${colors.labelBg};padding:0px 4px;border-radius:3px;border:1px solid ${statusColor}40;font-family:JetBrains Mono,monospace;font-size:8px;color:${statusColor};font-weight:600;white-space:nowrap;">${f.flightNumber}</div>
        </div>`,
                className: '',
                iconSize: [22, 36],
                iconAnchor: [11, 22],
            });

            const marker = L.marker([pos.lat, pos.lng], { icon: planeIcon, zIndexOffset: 500 })
                .bindPopup(`<div style="font-family:JetBrains Mono,monospace;font-size:11px;line-height:1.6;color:${colors.popupText};">
          <b style="color:${statusColor};font-size:13px;">${f.flightNumber}</b> <span style="color:${colors.popupSub};font-size:10px;">${f.airline?.name || ''}</span><br/>
          <span style="color:${colors.popupSub};">${f.origin}</span> → <span style="color:${colors.popupSub};">${f.destination}</span><br/>
          <span style="color:${colors.popupSub};">Alt:</span> ${f.altitude?.toLocaleString()} ft &nbsp;
          <span style="color:${colors.popupSub};">Spd:</span> ${f.speed} kts
          ${f.delayMinutes > 0 ? `<br/><span style="color:#F5A623;">⚠ +${f.delayMinutes}min delay</span>` : ''}
        </div>`)
                .addTo(map);
            layersRef.current.push(marker);
        });

        // === Render LIVE aircraft from OpenSky ===
        if (liveData.length > 0) {
            liveData.forEach(lf => {
                if (!lf.position?.lat || !lf.position?.lng) return;

                const planeColor = '#10B981'; // Emerald for live data
                const planeIcon = L.divIcon({
                    html: `<div style="position:relative;cursor:pointer;">
              <div style="font-size:10px;transform:rotate(${lf.heading || 0}deg);line-height:1;filter:drop-shadow(0 0 3px ${planeColor}80);">✈️</div>
            </div>`,
                    className: '',
                    iconSize: [12, 12],
                    iconAnchor: [6, 6],
                });

                const marker = L.marker([lf.position.lat, lf.position.lng], { icon: planeIcon, zIndexOffset: 200 })
                    .bindPopup(`<div style="font-family:JetBrains Mono,monospace;font-size:11px;line-height:1.6;color:${colors.popupText};">
              <b style="color:${planeColor};font-size:13px;">${lf.flightNumber}</b> <span style="color:${colors.popupSub};font-size:10px;">${lf.airline?.name || ''}</span><br/>
              <span style="color:${colors.popupSub};">🌍 ${lf.originCountry || ''}</span><br/>
              <span style="color:${colors.popupSub};">Alt:</span> ${lf.altitude?.toLocaleString()} ft &nbsp;
              <span style="color:${colors.popupSub};">Spd:</span> ${lf.speed} kts<br/>
              <span style="color:${colors.popupSub};">Hdg:</span> ${lf.heading}° &nbsp;
              <span style="color:${colors.popupSub};">V/S:</span> ${lf.verticalRate > 0 ? '+' : ''}${lf.verticalRate} ft/min
              <br/><span style="color:${planeColor};font-size:9px;">● LIVE from OpenSky Network</span>
            </div>`)
                    .addTo(map);
                layersRef.current.push(marker);
            });
        }

        // Center on the world
        map.setView([25, 55], 3);
    }

    function makeAirportPopup(apt) {
        const w = apt.weather || weatherData[apt.iata];
        return `<div style="font-family:JetBrains Mono,monospace;font-size:11px;line-height:1.7;color:${colors.popupText};min-width:160px;">
      <div style="font-size:14px;font-weight:700;color:${colors.popupAccent};margin-bottom:2px;">${apt.iata}</div>
      <div style="color:${colors.popupSub};font-size:10px;margin-bottom:6px;">${apt.name || ''}</div>
      <div style="color:${colors.popupSub};">📍 ${apt.city}, ${apt.country}</div>
      <div style="color:${colors.popupSub};">🏷️ ${apt.type === 'international' ? 'International' : 'Domestic'}</div>
      ${w ? `<div style="margin-top:4px;padding-top:4px;border-top:1px solid ${colors.popupBorder};">
        <span>${w.icon || ''}</span> ${w.temp || '—'}°C — ${w.condition || '—'}<br/>
        <span style="color:${colors.popupSub};font-size:10px;">💨 ${w.wind || '—'} km/h &nbsp; 💧 ${w.humidity || '—'}% &nbsp; 👁 ${w.visibility || '—'} km</span>
      </div>` : ''}
    </div>`;
    }

    return (
        <div className={`relative w-full h-full rounded-2xl overflow-hidden border ${isDark ? 'border-slate-800/50' : 'border-slate-300/50'}`}>
            <div ref={mapRef} className={`w-full h-full ${isDark ? '' : 'map-light'}`} style={{ minHeight: '400px' }} />

            {/* Map overlay label */}
            <div className={`absolute top-3 left-3 z-[1000] backdrop-blur-sm px-3 py-1.5 rounded-lg border ${isDark ? 'bg-navy/90 border-slate-700/50' : 'bg-white/90 border-slate-200'}`}>
                <span className={`text-[10px] uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {flight ? `✈ ${flight.flightNumber} • ${flight.origin} → ${flight.destination}` : `🌍 ${Object.keys(allAirports).length} Airports Worldwide`}
                </span>
            </div>

            {/* Theme toggle button */}
            <div className="absolute top-3 right-3 z-[1000] flex gap-1">
                <button
                    onClick={() => setMapTheme('light')}
                    className={`px-2.5 py-1.5 rounded-l-lg text-[10px] uppercase tracking-wider font-semibold transition-all border ${!isDark
                        ? 'bg-white text-slate-800 border-slate-300 shadow-sm'
                        : 'bg-navy/80 text-slate-500 border-slate-700/50 hover:text-slate-300'
                        }`}
                    title="Light map"
                >
                    ☀️ Light
                </button>
                <button
                    onClick={() => setMapTheme('dark')}
                    className={`px-2.5 py-1.5 rounded-r-lg text-[10px] uppercase tracking-wider font-semibold transition-all border ${isDark
                        ? 'bg-electric/20 text-electric border-electric/30'
                        : 'bg-white/80 text-slate-400 border-slate-300 hover:text-slate-600'
                        }`}
                    title="Dark map"
                >
                    🌙 Dark
                </button>
            </div>

            {/* Legend (global view) */}
            {!flight && (
                <div className={`absolute bottom-3 left-3 z-[1000] backdrop-blur-sm px-3 py-2 rounded-lg border ${isDark ? 'bg-navy/90 border-slate-700/50' : 'bg-white/90 border-slate-200'}`}>
                    <div className={`flex items-center gap-4 text-[9px] uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                        <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-500 opacity-70" /> International
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 opacity-50" /> Domestic
                        </span>
                        <span className="flex items-center gap-1.5">
                            ✈️ In Flight
                        </span>
                    </div>
                </div>
            )}

            {/* Telemetry overlay (selected flight) */}
            {flight && flight.altitude > 0 && (
                <div className={`absolute bottom-3 right-3 z-[1000] backdrop-blur-sm px-4 py-2.5 rounded-lg border ${isDark ? 'bg-navy/90 border-slate-700/50' : 'bg-white/90 border-slate-200'}`}>
                    <div className="flex items-center gap-4">
                        <TelemetryItem label="Alt" value={`${flight.altitude?.toLocaleString()} ft`} isDark={isDark} />
                        <div className={`w-px h-6 ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
                        <TelemetryItem label="Speed" value={`${flight.speed} kts`} isDark={isDark} />
                        <div className={`w-px h-6 ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
                        <TelemetryItem label="Hdg" value={`${flight.heading}°`} isDark={isDark} />
                        <div className={`w-px h-6 ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />
                        <TelemetryItem label="Progress" value={`${Math.round(flight.progress * 100)}%`} isDark={isDark} />
                    </div>
                </div>
            )}
        </div>
    );
}

function TelemetryItem({ label, value, isDark = true }) {
    return (
        <div>
            <div className="text-[9px] uppercase tracking-widest text-slate-500">{label}</div>
            <div className={`mono-value text-xs font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{value}</div>
        </div>
    );
}
