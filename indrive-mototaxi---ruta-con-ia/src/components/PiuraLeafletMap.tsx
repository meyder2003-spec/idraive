import React, { useEffect, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { ComputedRouteBundle, LatLngPoint } from '../types/app';

// Fix Leaflet default marker icon paths for Vite + React
const iconRetinaUrl = new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href;
const iconUrl = new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href;
const shadowUrl = new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href;

L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

interface PiuraLeafletMapProps {
  origin: LatLngPoint;
  originLabel: string;
  destination: LatLngPoint;
  destinationLabel: string;
  routeBundle: ComputedRouteBundle | null;
  mode: 'select' | 'compare' | 'live' | 'simple' | 'family-preview';
  selectedRoute?: 'A' | 'B';
  onSelectRoute?: (route: 'A' | 'B') => void;
  onOriginDragEnd?: (lat: number, lng: number) => void;
  onMapPickDestination?: (lat: number, lng: number) => void;
  mototaxiPosition?: LatLngPoint | null;
  activeLiveCoords?: [number, number][];
  congestedSegment?: [number, number][];
  congestionPoint?: LatLngPoint | null;
  congestionTriggered?: boolean;
  recalculating?: boolean;
  offlineMode?: boolean;
  highContrast?: boolean;
  heightClass?: string;
}

function createOriginIcon(hc: boolean): L.DivIcon {
  const bg = hc ? '#FFD700' : '#0B3B24';
  const dot = hc ? '#000000' : '#A3E635';
  const border = hc ? '#000000' : '#FFFFFF';
  return L.divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bg};border:3px solid ${border};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.35);">
      <div style="width:9px;height:9px;border-radius:9999px;background:${dot};"></div>
    </div>`,
  });
}

function createDestinationIcon(hc: boolean): L.DivIcon {
  const fill = hc ? '#FFD700' : '#157347';
  const inner = hc ? '#000000' : '#FFFFFF';
  return L.divIcon({
    className: '',
    iconSize: [30, 38],
    iconAnchor: [15, 36],
    html: `<svg width="30" height="38" viewBox="0 0 30 38" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35))">
      <path d="M15 1C7.82 1 2 6.82 2 14C2 23.75 15 36.5 15 36.5C15 36.5 28 23.75 28 14C28 6.82 22.18 1 15 1Z" fill="${fill}" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="15" cy="14" r="5" fill="${inner}"/>
    </svg>`,
  });
}

function createMototaxiIcon(hc: boolean): L.DivIcon {
  const body = hc ? '#FFD700' : '#157347';
  const canopy = hc ? '#000000' : '#A3E635';
  const halo = hc ? 'rgba(255,215,0,0.35)' : 'rgba(163,230,53,0.45)';
  return L.divIcon({
    className: '',
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    html: `<div style="width:38px;height:38px;border-radius:9999px;background:${halo};display:flex;align-items:center;justify-content:center;">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.45))">
        <rect x="2" y="4" width="20" height="14" rx="5" fill="${body}" stroke="#FFFFFF" stroke-width="2"/>
        <path d="M6 6.5H18L19.5 11.5H4.5L6 6.5Z" fill="${canopy}"/>
        <circle cx="7" cy="19.5" r="2.2" fill="#0F172A" stroke="#FFFFFF" stroke-width="1"/>
        <circle cx="17" cy="19.5" r="2.2" fill="#0F172A" stroke="#FFFFFF" stroke-width="1"/>
      </svg>
    </div>`,
  });
}

function createCongestionIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#DC2626;border:2px solid #FFFFFF;color:#FFFFFF;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.45);">!</div>`,
  });
}

const MapViewportController: React.FC<{
  origin: LatLngPoint;
  destination: LatLngPoint;
  routeCoords?: [number, number][];
  mode: PiuraLeafletMapProps['mode'];
  mototaxiPosition?: LatLngPoint | null;
}> = ({ origin, destination, routeCoords, mode, mototaxiPosition }) => {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 60);
    return () => clearTimeout(timer);
  }, [map, mode]);

  useEffect(() => {
    if (mode === 'live' && mototaxiPosition) {
      map.panTo([mototaxiPosition.lat, mototaxiPosition.lng], {
        animate: true,
        duration: 0.45,
      });
      return;
    }

    if (routeCoords && routeCoords.length > 1) {
      const bounds = L.latLngBounds(routeCoords);
      bounds.extend([origin.lat, origin.lng]);
      bounds.extend([destination.lat, destination.lng]);
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 16 });
    } else {
      const bounds = L.latLngBounds([
        [origin.lat, origin.lng],
        [destination.lat, destination.lng],
      ]);
      map.fitBounds(bounds, { padding: [34, 34], maxZoom: 15 });
    }
  }, [map, origin.lat, origin.lng, destination.lat, destination.lng, routeCoords, mode, mototaxiPosition]);

  return null;
};

const MapClickPicker: React.FC<{
  enabled: boolean;
  onPick: (lat: number, lng: number) => void;
}> = ({ enabled, onPick }) => {
  useMapEvents({
    click(e) {
      if (enabled) {
        onPick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
};

export const PiuraLeafletMap: React.FC<PiuraLeafletMapProps> = ({
  origin,
  originLabel,
  destination,
  destinationLabel,
  routeBundle,
  mode,
  selectedRoute = 'A',
  onSelectRoute,
  onOriginDragEnd,
  onMapPickDestination,
  mototaxiPosition,
  activeLiveCoords,
  congestedSegment,
  congestionPoint,
  congestionTriggered = false,
  recalculating = false,
  offlineMode = false,
  highContrast = false,
  heightClass = 'h-[220px]',
}) => {
  const originIcon = useMemo(() => createOriginIcon(highContrast), [highContrast]);
  const destIcon = useMemo(() => createDestinationIcon(highContrast), [highContrast]);
  const motoIcon = useMemo(() => createMototaxiIcon(highContrast), [highContrast]);
  const warningIcon = useMemo(() => createCongestionIcon(), []);

  const routeACoords = routeBundle?.routeA.coords ?? [
    [origin.lat, origin.lng],
    [destination.lat, destination.lng],
  ];
  const routeBCoords = routeBundle?.routeB.coords ?? [];

  const liveCoordsToDisplay =
    activeLiveCoords && activeLiveCoords.length > 1 ? activeLiveCoords : routeACoords;

  const routeAColor = highContrast ? '#FFD700' : '#157347';
  const routeBColor = highContrast ? '#FF9F1C' : '#F59E0B';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border ${
        highContrast
          ? 'high-contrast-map border-2 border-[#FFD700] bg-black'
          : 'border-[#C9D8CE] bg-[#ECF3EE]'
      } ${offlineMode ? 'offline-map-bg' : ''}`}
      role="region"
      aria-label={`Mapa real de Piura mostrando ruta desde ${originLabel} hasta ${destinationLabel}`}
    >
      <div className={`w-full ${heightClass}`}>
        <MapContainer
          center={[origin.lat, origin.lng]}
          zoom={14}
          scrollWheelZoom={true}
          zoomControl={true}
          attributionControl={false}
          className={`w-full h-full ${offlineMode ? 'offline-map-bg' : ''} ${
            highContrast ? 'high-contrast-map' : ''
          }`}
        >
          {!offlineMode && (
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
          )}

          <MapViewportController
            origin={origin}
            destination={destination}
            routeCoords={mode === 'live' ? liveCoordsToDisplay : routeACoords}
            mode={mode}
            mototaxiPosition={mode === 'live' ? mototaxiPosition : null}
          />

          <MapClickPicker
            enabled={mode === 'select' && Boolean(onMapPickDestination)}
            onPick={(lat, lng) => onMapPickDestination?.(lat, lng)}
          />

          {/* Route B (Congested / Alternative) */}
          {mode === 'compare' && routeBCoords.length > 1 && (
            <Polyline
              positions={routeBCoords}
              pathOptions={{
                color: routeBColor,
                weight: selectedRoute === 'B' ? 7 : 5,
                opacity: selectedRoute === 'B' ? 0.95 : 0.65,
                dashArray: '8 6',
              }}
              eventHandlers={{
                click: () => onSelectRoute?.('B'),
              }}
            />
          )}

          {/* Route A (Optimal IA) or Active Live Route */}
          {mode !== 'live' ? (
            <Polyline
              positions={routeACoords}
              pathOptions={{
                color: routeAColor,
                weight: selectedRoute === 'A' || mode !== 'compare' ? 6 : 4,
                opacity: selectedRoute === 'A' || mode !== 'compare' ? 0.95 : 0.55,
              }}
              eventHandlers={{
                click: () => onSelectRoute?.('A'),
              }}
            />
          ) : (
            <>
              {/* Active green route (or recalculated detour) */}
              <Polyline
                positions={liveCoordsToDisplay}
                pathOptions={{
                  color: routeAColor,
                  weight: 6,
                  opacity: 0.95,
                }}
              />
              {/* Red congestion block ahead on original route (RF03, RF04) */}
              {congestionTriggered && congestedSegment && congestedSegment.length > 1 && (
                <Polyline
                  positions={congestedSegment}
                  pathOptions={{
                    color: '#DC2626',
                    weight: 8,
                    opacity: 0.95,
                  }}
                />
              )}
            </>
          )}

          {/* Origin Marker (draggable in select mode) */}
          <Marker
            position={[origin.lat, origin.lng]}
            icon={originIcon}
            draggable={mode === 'select'}
            eventHandlers={{
              dragend: (e) => {
                const pos = e.target.getLatLng();
                onOriginDragEnd?.(pos.lat, pos.lng);
              },
            }}
          >
            <Popup>
              <strong>Origen:</strong> {originLabel}
            </Popup>
          </Marker>

          {/* Destination Marker */}
          <Marker position={[destination.lat, destination.lng]} icon={destIcon}>
            <Popup>
              <strong>Destino:</strong> {destinationLabel}
            </Popup>
          </Marker>

          {/* Congestion Warning Pin */}
          {congestionTriggered && congestionPoint && (
            <Marker position={[congestionPoint.lat, congestionPoint.lng]} icon={warningIcon}>
              <Popup>Tráfico detectado adelante · Desvío IA activo</Popup>
            </Marker>
          )}

          {/* Animated Mototaxi Marker */}
          {mode !== 'select' && mode !== 'compare' && mototaxiPosition && (
            <Marker
              position={[mototaxiPosition.lat, mototaxiPosition.lng]}
              icon={motoIcon}
              zIndexOffset={500}
            >
              <Popup>Mototaxi Verificado · Placa A1B-234</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* Bottom Floating Legend Strip */}
      <div
        className={`px-3 py-1.5 text-[11px] font-bold flex items-center justify-between gap-2 border-t ${
          highContrast
            ? 'bg-black text-white border-[#FFD700]'
            : 'bg-white/95 text-[#0B3B24] border-[#D8E2DC]'
        }`}
      >
        <div className="flex items-center gap-2.5 truncate">
          <span className="inline-flex items-center gap-1">
            <span
              className="inline-block w-3 h-1 rounded-full"
              style={{ backgroundColor: routeAColor }}
              aria-hidden="true"
            />
            Ruta IA
          </span>
          {(mode === 'compare' || congestionTriggered) && (
            <span className="inline-flex items-center gap-1">
              <span
                className="inline-block w-3 h-1 rounded-full"
                style={{ backgroundColor: congestionTriggered ? '#DC2626' : routeBColor }}
                aria-hidden="true"
              />
              {congestionTriggered ? 'Tráfico rojo' : 'Alterna'}
            </span>
          )}
        </div>
        <span className="font-mono-tabular text-[10px] shrink-0">
          {offlineMode ? 'OFFLINE CACHÉ' : 'OSM · OSRM PIURA'}
        </span>
      </div>

      {/* Interactive Pick Hint on Screen 1 */}
      {mode === 'select' && (
        <div
          className={`pointer-events-none absolute top-2.5 right-2.5 z-20 px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-sm ${
            highContrast
              ? 'bg-[#FFD700] text-black'
              : 'bg-[#0B3B24]/90 text-white'
          }`}
        >
          Toca el mapa para fijar destino
        </div>
      )}

      {/* Recalculating AI Banner */}
      {recalculating && (
        <div
          role="status"
          aria-live="assertive"
          className={`absolute inset-x-3 top-3 z-30 flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold shadow-md ${
            highContrast
              ? 'bg-[#FFD700] text-black border-2 border-black'
              : 'bg-[#0B3B24] text-white'
          }`}
        >
          <span>IA recalculando ruta alterna en Piura...</span>
          <span className="font-mono-tabular">OSRM</span>
        </div>
      )}
    </div>
  );
};
