import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../styles/CityMapReal.css';

// ─── Hexagon helper ────────────────────────────────────────────────
// Returns 6 [lat, lng] vertices for a pointy-top hexagon
// radiusLat / radiusLng compensate for map projection stretching
function hexVertices(centerLat, centerLng, radiusLat = 0.022, radiusLng = 0.028) {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 180) * (60 * i - 30); // pointy-top
    return [
      centerLat + radiusLat * Math.cos(angle),
      centerLng + radiusLng * Math.sin(angle),
    ];
  });
}

// ─── Zone definitions over Mumbai ─────────────────────────────────
const ZONES = [
  {
    id: 'residential',
    label: 'Residential Zone',
    emoji: '🏘️',
    color: '#3b82f6',
    center: [19.038, 72.855],   // Dharavi / Sion
    stats: {
      population: '42,500',
      density: 'High',
      avgIncome: '₹58K/yr',
      greenSpace: '18%',
      trafficLevel: 'Moderate',
      satisfaction: '⭐ 4.2 / 5',
    },
    description: 'High-density residential area. Mix of low-rise buildings and chawls.',
    aiHint: 'Focus on affordable housing expansion, sanitation, and transit access for residents.',
  },
  {
    id: 'commercial',
    label: 'Commercial Zone',
    emoji: '🏬',
    color: '#f59e0b',
    center: [19.065, 72.868],   // Bandra-Kurla Complex
    stats: {
      businesses: '1,240',
      footTraffic: '~18K/day',
      avgRent: '₹4,200/sq.ft',
      vacancy: '7.3%',
      trafficLevel: 'High',
      satisfaction: '⭐ 4.0 / 5',
    },
    description: 'Prime business district (BKC). Corporate offices, banks, and retail.',
    aiHint: 'Analyse peak congestion windows and suggest dynamic parking pricing strategies.',
  },
  {
    id: 'industrial',
    label: 'Industrial Zone',
    emoji: '🏭',
    color: '#ef4444',
    center: [19.085, 72.900],   // MIDC Andheri East
    stats: {
      facilities: '320 units',
      workers: '8,800',
      airQuality: 'AQI 78 (Mod)',
      noiseLevel: '68 dB avg',
      trafficLevel: 'Heavy (AM)',
      satisfaction: '⭐ 3.1 / 5',
    },
    description: 'MIDC industrial belt. Manufacturing, warehousing, and logistics.',
    aiHint: 'Prioritise emission reduction plans and green-buffer zones near residential edges.',
  },
  {
    id: 'parks',
    label: 'Green Zone',
    emoji: '🌳',
    color: '#22c55e',
    center: [19.213, 72.911],   // Sanjay Gandhi National Park
    stats: {
      area: '4.2 km²',
      visitors: '~6K/day',
      treeCount: '12,400+',
      co2Offset: '840 t/yr',
      trafficLevel: 'Very Low',
      satisfaction: '⭐ 4.8 / 5',
    },
    description: 'SGNP — largest urban national park in the world. Biodiversity hotspot.',
    aiHint: 'Ensure pedestrian connectivity and propose eco-tourism expansion to reduce encroachment.',
  },
  {
    id: 'transport',
    label: 'Transport Hub',
    emoji: '🚉',
    color: '#a855f7',
    center: [19.095, 72.837],   // Andheri Station / Airport area
    stats: {
      dailyCommuters: '95,000',
      busRoutes: '24 lines',
      avgDelay: '4.2 min',
      coverage: '82% city',
      trafficLevel: 'Critical',
      satisfaction: '⭐ 3.7 / 5',
    },
    description: 'Andheri transit interchange — metro, suburban rail, and CSIA airport corridor.',
    aiHint: 'Simulate adding 3 express metro corridors to reduce average door-to-door commute by 35%.',
  },
];

// ─── Component ────────────────────────────────────────────────────
const CityMapReal = ({ selectedZone, onZoneClick }) => {
  const mapRef = useRef(null);
  const layerRefs = useRef({});
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (mapInstanceRef.current) return; // Already initialised

    const map = L.map(mapRef.current, {
      center: [19.076, 72.877],
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    // Dark Carto tile layer (no API key needed)
    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      {
        attribution: '© <a href="https://carto.com/">CARTO</a> © <a href="https://www.openstreetmap.org/copyright">OSM</a>',
        subdomains: 'abcd',
        maxZoom: 19,
      }
    ).addTo(map);

    // Build hex polygons
    ZONES.forEach((zone) => {
      const coords = hexVertices(...zone.center);
      const poly = L.polygon(coords, {
        color: zone.color,
        weight: 2,
        opacity: 0.85,
        fillColor: zone.color,
        fillOpacity: 0.18,
        className: `hex-zone hex-${zone.id}`,
      }).addTo(map);

      // Tooltip (hover)
      poly.bindTooltip(
        `<div class="hex-tooltip">
          <span class="hex-tt-emoji">${zone.emoji}</span>
          <div>
            <div class="hex-tt-name">${zone.label}</div>
            <div class="hex-tt-desc">${zone.description}</div>
          </div>
        </div>`,
        { sticky: true, direction: 'top', offset: [0, -10], className: 'custom-tooltip' }
      );

      // Emoji DivIcon label
      const icon = L.divIcon({
        className: '',
        html: `<div class="hex-label" style="color:${zone.color}">
          <span>${zone.emoji}</span>
          <span class="hex-label-text">${zone.label}</span>
        </div>`,
        iconSize: [120, 36],
        iconAnchor: [60, 18],
      });
      L.marker(zone.center, { icon, interactive: false }).addTo(map);

      // Click
      poly.on('click', () => onZoneClick(zone));

      // Hover highlight
      poly.on('mouseover', () => {
        poly.setStyle({ fillOpacity: 0.40, weight: 3 });
      });
      poly.on('mouseout', () => {
        const isSelected = selectedZone?.id === zone.id;
        poly.setStyle({ fillOpacity: isSelected ? 0.38 : 0.18, weight: isSelected ? 3 : 2 });
      });

      layerRefs.current[zone.id] = poly;
    });

    mapInstanceRef.current = map;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update styles when selected zone changes
  useEffect(() => {
    ZONES.forEach((zone) => {
      const poly = layerRefs.current[zone.id];
      if (!poly) return;
      const isSelected = selectedZone?.id === zone.id;
      poly.setStyle({
        fillOpacity: isSelected ? 0.42 : 0.18,
        weight: isSelected ? 3.5 : 2,
        opacity: isSelected ? 1 : 0.85,
      });
    });
  }, [selectedZone]);

  return <div ref={mapRef} className="leaflet-map-container" />;
};

export { ZONES };
export default CityMapReal;
