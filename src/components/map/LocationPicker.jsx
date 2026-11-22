import React, { useEffect, useRef, useState, useMemo } from 'react';

// Tile provider definitions matching Google Maps styles
const TILE_LAYERS = {
  normal: {
    name: 'Map',
    icon: '🗺️',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    options: {
      subdomains: 'abcd',
      maxZoom: 20,
      attribution: '© OpenStreetMap, © CARTO'
    }
  },
  satellite: {
    name: 'Satellite',
    icon: '🛰️',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    overlayUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    options: {
      maxZoom: 19,
      attribution: '© Esri, Maxar, Earthstar Geographics'
    }
  },
  '3d': {
    name: '3D Terrain',
    icon: '🏔️',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    options: {
      maxZoom: 19,
      attribution: '© Esri, DeLorme, NAVTEQ, TomTom'
    }
  },
  dark: {
    name: 'Dark',
    icon: '🌙',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    options: {
      subdomains: 'abcd',
      maxZoom: 20,
      attribution: '© OpenStreetMap, © CARTO'
    }
  }
};

export default function LocationPicker({ value, onChange, collegeLocation, height = '360px' }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const currentTileLayerRef = useRef(null);
  const currentOverlayLayerRef = useRef(null);
  const markerRef = useRef(null);
  const LRef = useRef(null);

  const [mapType, setMapType] = useState('normal'); // 'normal', 'satellite', '3d', 'dark'
  const [is3DActive, setIs3DActive] = useState(false);
  const [showHybridLabels, setShowHybridLabels] = useState(true);
  const [selectedLabel, setSelectedLabel] = useState(value?.label || collegeLocation?.label || '');
  const [coordinates, setCoordinates] = useState({
    lat: value?.lat || collegeLocation?.lat || 12.9965,
    lng: value?.lng || collegeLocation?.lng || 75.3284
  });
  const [isResolving, setIsResolving] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Generate dynamic campus landmarks based on current campus location
  const campusLandmarks = useMemo(() => {
    const baseLat = collegeLocation?.lat || coordinates.lat;
    const baseLng = collegeLocation?.lng || coordinates.lng;
    const campusName = collegeLocation?.label?.split(',')[0] || 'Campus';

    return [
      { name: '🎯 Center', label: `${campusName} Main Campus`, lat: baseLat, lng: baseLng },
      { name: '📚 Library', label: 'Central Library & Reading Hall', lat: baseLat + 0.00045, lng: baseLng + 0.00055 },
      { name: '💻 Academic Block', label: 'Tech & Engineering Departments', lat: baseLat + 0.00085, lng: baseLng + 0.00095 },
      { name: '🚪 Main Gate', label: 'Campus Main Entrance / Security Post', lat: baseLat + 0.00115, lng: baseLng - 0.00075 },
      { name: '☕ Cafeteria', label: 'Student Food Court & Canteen', lat: baseLat - 0.00065, lng: baseLng + 0.00045 },
      { name: '🛏️ Hostels', label: 'Student Resident Halls', lat: baseLat - 0.0011, lng: baseLng - 0.00065 },
    ];
  }, [collegeLocation, coordinates.lat, coordinates.lng]);

  // Create iconic Google Maps teardrop marker pin
  const createGooglePin = (L) => {
    return L.divIcon({
      html: `
        <div class="gmaps-marker-wrapper gmaps-pin-bounce" style="width:34px;height:44px;margin-left:-17px;margin-top:-44px;">
          <svg width="34" height="44" viewBox="0 0 34 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 0C7.61 0 0 7.61 0 17C0 29.75 17 44 17 44C17 44 34 29.75 34 17C34 7.61 26.39 0 17 0Z" fill="#EA4335"/>
            <path d="M17 1C8.16 1 1 8.16 1 17C1 28.5 15.5 41.5 17 42.8C18.5 41.5 33 28.5 33 17C33 8.16 25.84 1 17 1Z" stroke="#B31412" stroke-width="1.2"/>
            <circle cx="17" cy="16" r="6" fill="#FFFFFF"/>
            <circle cx="17" cy="16" r="3" fill="#EA4335"/>
          </svg>
          <div style="position:absolute;bottom:-2px;left:50%;transform:translateX(-50%);width:14px;height:4px;background:rgba(0,0,0,0.35);border-radius:50%;filter:blur(1px);"></div>
        </div>
      `,
      iconSize: [34, 44],
      iconAnchor: [17, 44],
      className: '',
    });
  };

  // Switch base tile layer
  const applyTileLayer = (type, hybrid = showHybridLabels) => {
    const map = mapInstanceRef.current;
    const L = LRef.current;
    if (!map || !L) return;

    if (currentTileLayerRef.current) {
      map.removeLayer(currentTileLayerRef.current);
      currentTileLayerRef.current = null;
    }
    if (currentOverlayLayerRef.current) {
      map.removeLayer(currentOverlayLayerRef.current);
      currentOverlayLayerRef.current = null;
    }

    const cfg = TILE_LAYERS[type] || TILE_LAYERS.normal;
    currentTileLayerRef.current = L.tileLayer(cfg.url, cfg.options).addTo(map);

    // If satellite and hybrid labels enabled, add reference overlay layer
    if (type === 'satellite' && hybrid && cfg.overlayUrl) {
      currentOverlayLayerRef.current = L.tileLayer(cfg.overlayUrl, {
        maxZoom: 19,
        pane: 'overlayPane'
      }).addTo(map);
    }
  };

  // Initialize Leaflet map
  useEffect(() => {
    let isCancelled = false;
    if (mapInstanceRef.current || !mapRef.current) return;

    import('leaflet').then((L) => {
      if (isCancelled || !mapRef.current || mapRef.current._leaflet_id != null) return;
      LRef.current = L;

      const initialLat = value?.lat || collegeLocation?.lat || 12.9965;
      const initialLng = value?.lng || collegeLocation?.lng || 75.3284;

      const map = L.map(mapRef.current, {
        center: [initialLat, initialLng],
        zoom: 16,
        zoomControl: false, // Custom Google Maps zoom control used
        attributionControl: false,
      });

      mapInstanceRef.current = map;
      applyTileLayer(mapType, showHybridLabels);

      const icon = createGooglePin(L);

      // Place initial marker
      markerRef.current = L.marker([initialLat, initialLng], { icon }).addTo(map);

      // Handle map click to place/move marker
      map.on('click', async (e) => {
        const { lat, lng } = e.latlng;
        setCoordinates({ lat, lng });

        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng], { icon }).addTo(map);
        }

        resolveLocation(lat, lng);
      });
    });

    return () => {
      isCancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
        currentTileLayerRef.current = null;
        currentOverlayLayerRef.current = null;
      }
    };
  }, []);

  // Sync layer changes
  useEffect(() => {
    applyTileLayer(mapType, showHybridLabels);
  }, [mapType, showHybridLabels]);

  // Update when collegeLocation prop changes
  useEffect(() => {
    if (mapInstanceRef.current && collegeLocation?.lat && collegeLocation?.lng) {
      const lat = collegeLocation.lat;
      const lng = collegeLocation.lng;
      setCoordinates({ lat, lng });
      mapInstanceRef.current.setView([lat, lng], 16);

      if (!value?.lat && markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
        setSelectedLabel(collegeLocation.label || '');
        onChange && onChange({ lat, lng, label: collegeLocation.label });
      }
    }
  }, [collegeLocation]);

  // Reverse geocode lat/lng to readable place name
  const resolveLocation = async (lat, lng) => {
    const fallbackLabel = `Lat: ${lat.toFixed(5)}°, Lng: ${lng.toFixed(5)}°`;
    setIsResolving(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
        headers: { 'User-Agent': 'UniRetrieve-GoogleMaps-UI' }
      });
      if (res.ok) {
        const data = await res.json();
        const displayName = data.name || data.display_name;
        if (displayName) {
          const shortened = displayName.split(',').slice(0, 3).join(', ').trim();
          setSelectedLabel(shortened);
          onChange && onChange({ lat, lng, label: shortened });
          setIsResolving(false);
          return;
        }
      }
      setSelectedLabel(fallbackLabel);
      onChange && onChange({ lat, lng, label: fallbackLabel });
    } catch {
      setSelectedLabel(fallbackLabel);
      onChange && onChange({ lat, lng, label: fallbackLabel });
    } finally {
      setIsResolving(false);
    }
  };

  // Landmark jump
  const handleSelectLandmark = (lm) => {
    if (!mapInstanceRef.current) return;
    setCoordinates({ lat: lm.lat, lng: lm.lng });
    setSelectedLabel(lm.label);
    onChange && onChange({ lat: lm.lat, lng: lm.lng, label: lm.label });

    if (markerRef.current) {
      markerRef.current.setLatLng([lm.lat, lm.lng]);
    }
    mapInstanceRef.current.flyTo([lm.lat, lm.lng], 17, {
      duration: 1.0,
      easeLinearity: 0.25
    });
  };

  // Search coordinates or address
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || !mapInstanceRef.current) return;

    // Check if user entered coordinates (e.g. "12.9965, 75.3284")
    const coordMatch = searchQuery.match(/^(-?\d+\.?\d*)[,\s]+(-?\d+\.?\d*)$/);
    if (coordMatch) {
      const lat = parseFloat(coordMatch[1]);
      const lng = parseFloat(coordMatch[2]);
      if (!isNaN(lat) && !isNaN(lng)) {
        setCoordinates({ lat, lng });
        if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
        mapInstanceRef.current.flyTo([lat, lng], 17);
        resolveLocation(lat, lng);
        setSearchQuery('');
        return;
      }
    }

    // Geocode via Nominatim
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          const first = data[0];
          const lat = parseFloat(first.lat);
          const lng = parseFloat(first.lon);
          setCoordinates({ lat, lng });
          const label = first.display_name.split(',').slice(0, 3).join(', ');
          setSelectedLabel(label);
          onChange && onChange({ lat, lng, label });
          if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
          mapInstanceRef.current.flyTo([lat, lng], 17);
          setSearchQuery('');
        }
      })
      .catch(console.error);
  };

  // Center on campus
  const handleCenterCampus = () => {
    if (!mapInstanceRef.current) return;
    const lat = collegeLocation?.lat || 12.9965;
    const lng = collegeLocation?.lng || 75.3284;
    setCoordinates({ lat, lng });
    setSelectedLabel(collegeLocation?.label || 'Campus Center');
    onChange && onChange({ lat, lng, label: collegeLocation?.label });

    if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
    mapInstanceRef.current.flyTo([lat, lng], 16, { duration: 1.0 });
  };

  // Zoom controls
  const handleZoomIn = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
  };
  const handleZoomOut = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
  };

  // 3D Tilt toggle
  const toggle3DTilt = () => {
    setIs3DActive(prev => {
      const next = !prev;
      if (next && mapType === 'normal') {
        setMapType('3d');
      }
      return next;
    });
  };

  const copyCoordinates = () => {
    const text = `${coordinates.lat.toFixed(5)}, ${coordinates.lng.toFixed(5)}`;
    navigator.clipboard.writeText(text);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  return (
    <div className="flex flex-col w-full bg-[#1e293b]/90 rounded-xl overflow-hidden border border-white/10 shadow-2xl">
      {/* 1. Google Maps Top Search & Campus Landmarks Bar */}
      <div className="p-2.5 bg-[#0f172a] border-b border-white/10 flex flex-col gap-2 z-20">
        <div className="flex items-center gap-2">
          {/* Google Maps Logo Icon */}
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-md">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#EA4335"/>
              <circle cx="12" cy="9" r="3.5" fill="#FFFFFF"/>
            </svg>
          </div>

          {/* Search box */}
          <form onSubmit={handleSearchSubmit} className="flex-grow flex items-center bg-[#1e293b] border border-white/10 rounded-lg px-3 py-1.5 focus-within:border-amber-400/60 transition-colors shadow-inner">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search landmarks or coordinates (e.g. 12.9965, 75.3284)..."
              className="w-full bg-transparent text-xs text-white placeholder-white/40 focus:outline-none"
            />
            <button type="submit" className="text-white/40 hover:text-white transition-colors ml-1">
              🔍
            </button>
          </form>

          {/* 3D Perspective Button */}
          <button
            type="button"
            onClick={toggle3DTilt}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border shadow-sm ${
              is3DActive
                ? 'bg-amber-500 text-black border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                : 'bg-[#1e293b] text-white/80 border-white/10 hover:bg-white/10'
            }`}
            title="Toggle 3D Aerial Perspective"
          >
            <span>{is3DActive ? '🧊' : '📐'}</span>
            <span>{is3DActive ? '3D Active' : '3D View'}</span>
          </button>
        </div>

        {/* Quick Campus Landmark Jump Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] scrollbar-none">
          <span className="text-[10px] text-white/40 uppercase tracking-wider font-semibold whitespace-nowrap mr-0.5">
            Landmarks:
          </span>
          {campusLandmarks.map((lm) => (
            <button
              key={lm.name}
              type="button"
              onClick={() => handleSelectLandmark(lm)}
              className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 hover:text-white transition-colors whitespace-nowrap text-[11px] flex items-center gap-1"
            >
              {lm.name}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Map Viewport with Google Maps Controls & 3D Tilt Wrapper */}
      <div className="relative w-full map-3d-perspective-container" style={{ minHeight: height }}>
        {/* Floating Google Maps Style Type Switcher (Top Left) */}
        <div className="absolute top-3 left-3 z-[1000] flex items-center bg-[#0f172a]/90 backdrop-blur-md border border-white/20 rounded-lg p-1 shadow-xl">
          {Object.entries(TILE_LAYERS).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setMapType(key);
                if (key === '3d') setIs3DActive(true);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                mapType === key
                  ? 'bg-amber-500 text-black shadow-md font-bold'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>{cfg.icon}</span>
              <span>{cfg.name}</span>
            </button>
          ))}

          {/* Satellite Hybrid Labels Toggle */}
          {mapType === 'satellite' && (
            <button
              type="button"
              onClick={() => setShowHybridLabels(prev => !prev)}
              className={`ml-1 px-2 py-0.5 rounded text-[10px] border transition-colors ${
                showHybridLabels
                  ? 'bg-white/20 text-white border-white/30'
                  : 'bg-black/40 text-white/50 border-white/10'
              }`}
              title="Toggle Street and Campus Labels Overlay"
            >
              Labels {showHybridLabels ? 'ON' : 'OFF'}
            </button>
          )}
        </div>

        {/* 3D Mode Badge Indicator (When 3D is active) */}
        {is3DActive && (
          <div className="absolute top-3 right-3 z-[1000] px-2.5 py-1 rounded-md bg-amber-500/90 text-black text-[11px] font-bold shadow-lg flex items-center gap-1 border border-amber-300 animate-pulse">
            <span>🧊 3D Perspective Aerial Pitch</span>
          </div>
        )}

        {/* Leaflet Map Div (with 3D perspective tilt class) */}
        <div
          ref={mapRef}
          className={`w-full transition-transform duration-500 ${is3DActive ? 'map-3d-tilt-active' : 'map-3d-tilt-inactive'}`}
          style={{ height: height, background: '#0f172a' }}
        />

        {/* Google Maps Floating Controls (Bottom Right) */}
        <div className="absolute bottom-4 right-3 z-[1000] flex flex-col gap-2 items-center">
          {/* Recenter Campus GPS Crosshair Button */}
          <button
            type="button"
            onClick={handleCenterCampus}
            className="w-9 h-9 rounded-full bg-[#0f172a]/90 backdrop-blur-md border border-white/20 text-amber-400 hover:text-white hover:bg-amber-500/80 shadow-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            title="Recenter on Campus"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="7"/>
              <line x1="12" y1="1" x2="12" y2="4"/>
              <line x1="12" y1="20" x2="12" y2="23"/>
              <line x1="1" y1="12" x2="4" y2="12"/>
              <line x1="20" y1="12" x2="23" y2="12"/>
            </svg>
          </button>

          {/* Stacked Google Maps Zoom Control */}
          <div className="flex flex-col bg-[#0f172a]/90 backdrop-blur-md border border-white/20 rounded-lg overflow-hidden shadow-xl">
            <button
              type="button"
              onClick={handleZoomIn}
              className="w-9 h-9 text-white font-bold text-lg hover:bg-white/10 flex items-center justify-center transition-colors border-b border-white/10 active:bg-white/20"
              title="Zoom In"
            >
              +
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="w-9 h-9 text-white font-bold text-lg hover:bg-white/10 flex items-center justify-center transition-colors active:bg-white/20"
              title="Zoom Out"
            >
              −
            </button>
          </div>
        </div>
      </div>

      {/* 3. Google Maps Style Location Info Place Card (Footer) */}
      <div className="p-3 bg-[#0f172a] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5 flex-grow min-w-0">
          <div className="w-7 h-7 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 mt-0.5 border border-red-500/30">
            📍
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white truncate max-w-sm">
                {isResolving ? 'Resolving campus address...' : (selectedLabel || 'Selected Campus Pin')}
              </span>
              {isResolving && (
                <div className="w-3 h-3 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
              )}
            </div>
            <p className="text-[11px] text-white/50 font-mono mt-0.5">
              {coordinates.lat.toFixed(5)}° N, {coordinates.lng.toFixed(5)}° E • Click map anywhere to reposition pin
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={copyCoordinates}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-white/80 font-mono transition-colors flex items-center gap-1"
          >
            <span>{copiedCoords ? '✓' : '📋'}</span>
            <span>{copiedCoords ? 'Copied' : 'Copy Coords'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
