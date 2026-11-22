import React, { useEffect, useRef, useState, useMemo } from 'react';

const TILE_LAYERS = {
  normal: {
    name: 'Normal',
    icon: '🗺️',
    url: 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: '© Google Maps'
  },
  satellite: {
    name: 'Satellite',
    icon: '🛰️',
    url: 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: '© Google Maps Satellite'
  },
  '3d': {
    name: '3D Terrain',
    icon: '🏔️',
    url: 'https://mt{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: '© Google Maps Terrain'
  }
};

export default function HeatmapWidget({ points = [], zones = [], defaultCenter = null }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const LRef = useRef(null);

  const [mapType, setMapType] = useState('normal');
  const [is3DTilt, setIs3DTilt] = useState(false);

  const computedCenter = useMemo(() => {
    if (defaultCenter && defaultCenter.lat && defaultCenter.lng) {
      return [defaultCenter.lat, defaultCenter.lng];
    }
    if (zones.length > 0) {
      const avgLat = zones.reduce((acc, z) => acc + z.lat, 0) / zones.length;
      const avgLng = zones.reduce((acc, z) => acc + z.lng, 0) / zones.length;
      return [avgLat, avgLng];
    }
    if (points.length > 0) {
      const avgLat = points.reduce((acc, p) => acc + p[0], 0) / points.length;
      const avgLng = points.reduce((acc, p) => acc + p[1], 0) / points.length;
      return [avgLat, avgLng];
    }
    return [12.9965, 75.3284];
  }, [zones, points, defaultCenter]);

  const handleMapTypeChange = (type) => {
    setMapType(type);
    const cfg = TILE_LAYERS[type];
    if (tileLayerRef.current && cfg) {
      tileLayerRef.current.setUrl(cfg.url);
    }
  };

  useEffect(() => {
    let isCancelled = false;
    if (mapInstanceRef.current || !mapRef.current) return;

    import('leaflet').then((L) => {
      if (isCancelled || !mapRef.current || mapRef.current._leaflet_id != null) return;
      LRef.current = L;

      const map = L.map(mapRef.current, {
        center: computedCenter,
        zoom: 16,
        zoomControl: false,
        attributionControl: false,
      });

      const cfg = TILE_LAYERS[mapType] || TILE_LAYERS.normal;
      const layer = L.tileLayer(cfg.url, {
        subdomains: cfg.subdomains,
        maxZoom: cfg.maxZoom,
      }).addTo(map);

      tileLayerRef.current = layer;
      mapInstanceRef.current = map;

      // Add high loss zone areas
      zones.forEach(zone => {
        const color = zone.count > 30 ? '#ef4444' : zone.count > 20 ? '#f59e0b' : '#3b82f6';
        const circle = L.circle([zone.lat, zone.lng], {
          color: color,
          fillColor: color,
          fillOpacity: 0.25,
          radius: Math.max(zone.count * 6, 40),
          weight: 2,
        }).addTo(map);

        circle.bindPopup(`
          <div style="font-family:inherit;color:#fff;background:#0f172a;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.15)">
            <div style="font-weight:bold;color:${color};font-size:13px;margin-bottom:4px">📍 ${zone.name}</div>
            <div style="font-size:12px;color:#cbd5e1">Loss Incidents: <strong style="color:#fff">${zone.count}</strong> reports</div>
            <div style="font-size:11px;color:${zone.trend?.startsWith('+') ? '#f87171' : '#4ade80'};margin-top:2px">Trend: ${zone.trend || 'Stable'}</div>
          </div>
        `, { className: 'dark-popup' });
      });

      // Add point markers
      points.forEach(([lat, lng, intensity]) => {
        const markerColor = intensity > 0.7 ? '#ef4444' : intensity > 0.5 ? '#f59e0b' : '#38bdf8';
        L.circleMarker([lat, lng], {
          radius: 5 + intensity * 5,
          color: 'rgba(255,255,255,0.7)',
          weight: 1,
          fillColor: markerColor,
          fillOpacity: 0.75,
        }).addTo(map);
      });
    });

    return () => {
      isCancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerRef.current = null;
      }
    };
  }, []);

  const handleCenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(computedCenter, 16, { duration: 0.8 });
    }
  };

  return (
    <div className="flex flex-col w-full bg-[#0f172a] rounded-xl overflow-hidden border border-white/10 shadow-2xl">
      {/* Header bar */}
      <div className="p-2.5 bg-[#0b1120] border-b border-white/10 flex items-center justify-between gap-2 z-20">
        <div className="flex items-center bg-[#1e293b] border border-white/10 rounded-lg p-0.5">
          {Object.entries(TILE_LAYERS).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => handleMapTypeChange(key)}
              className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all ${
                mapType === key
                  ? 'bg-amber-500 text-black font-bold shadow'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>{cfg.icon}</span>
              <span>{cfg.name}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIs3DTilt(prev => !prev)}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border ${
            is3DTilt
              ? 'bg-amber-500 text-black border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
              : 'bg-[#1e293b] text-white/80 border-white/10 hover:bg-white/10'
          }`}
        >
          <span>📐 {is3DTilt ? '3D Active' : '3D View'}</span>
        </button>
      </div>

      {/* Map viewport */}
      <div className="relative w-full map-3d-perspective-container" style={{ minHeight: '340px' }}>
        <div
          ref={mapRef}
          className={`w-full transition-transform duration-500 ${is3DTilt ? 'map-3d-tilt-active' : 'map-3d-tilt-inactive'}`}
          style={{ height: '340px', background: '#0f172a' }}
        />

        {/* Floating controls */}
        <div className="absolute bottom-3 right-3 z-[1000] flex flex-col gap-1.5 items-center">
          <button
            type="button"
            onClick={handleCenter}
            className="w-8 h-8 rounded-full bg-[#0f172a]/95 backdrop-blur-md border border-white/20 text-amber-400 hover:text-white hover:bg-amber-500 shadow-lg flex items-center justify-center transition-all hover:scale-105"
            title="Center Incident Clusters"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="7"/>
              <line x1="12" y1="1" x2="12" y2="4"/>
              <line x1="12" y1="20" x2="12" y2="23"/>
              <line x1="1" y1="12" x2="4" y2="12"/>
              <line x1="20" y1="12" x2="23" y2="12"/>
            </svg>
          </button>

          <div className="flex flex-col bg-[#0f172a]/95 backdrop-blur-md border border-white/20 rounded-lg overflow-hidden shadow-lg">
            <button
              type="button"
              onClick={() => mapInstanceRef.current && mapInstanceRef.current.zoomIn()}
              className="w-8 h-8 text-white font-bold text-base hover:bg-white/10 flex items-center justify-center border-b border-white/10"
              title="Zoom In"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => mapInstanceRef.current && mapInstanceRef.current.zoomOut()}
              className="w-8 h-8 text-white font-bold text-base hover:bg-white/10 flex items-center justify-center"
              title="Zoom Out"
            >
              −
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
