import React, { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  Clock,
  Crosshair,
  Loader2,
  MapPin,
  Mic,
  Navigation,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PIURA_DESTINATIONS, PIURA_ORIGINS } from '../../data/piuraData';
import {
  AccessibilitySettings,
  ComputedRouteBundle,
  GpsOriginStatus,
  LatLngPoint,
  NominatimSuggestion,
  PiuraDestination,
} from '../../types/app';
import { searchPiuraPlaces } from '../../utils/piuraRouting';
import { PiuraLeafletMap } from '../PiuraLeafletMap';

interface Screen1HomeProps {
  originCoords: LatLngPoint;
  originLabel: string;
  gpsStatus: GpsOriginStatus;
  destinationCoords: LatLngPoint;
  destinationText: string;
  selectedPresetId: string | null;
  routeBundle: ComputedRouteBundle | null;
  routeLoading: boolean;
  accessibility: AccessibilitySettings;
  offlineMode: boolean;
  onRequestGps: () => void;
  onSelectOriginPreset: (label: string, coords: LatLngPoint) => void;
  onOriginDragEnd: (lat: number, lng: number) => void;
  onChangeDestinationText: (value: string) => void;
  onSelectNominatimDestination: (suggestion: NominatimSuggestion) => void;
  onSelectPresetDestination: (dest: PiuraDestination) => void;
  onMapPickDestination: (lat: number, lng: number) => void;
  onOpenVoiceDictation: () => void;
  onApplySmartSuggestion: () => void;
  onSearchRoute: () => void;
  onGoSimpleMode: () => void;
  onGoAccessibility: () => void;
}

export const Screen1Home: React.FC<Screen1HomeProps> = ({
  originCoords,
  originLabel,
  gpsStatus,
  destinationCoords,
  destinationText,
  selectedPresetId,
  routeBundle,
  routeLoading,
  accessibility,
  offlineMode,
  onRequestGps,
  onSelectOriginPreset,
  onOriginDragEnd,
  onChangeDestinationText,
  onSelectNominatimDestination,
  onSelectPresetDestination,
  onMapPickDestination,
  onOpenVoiceDictation,
  onApplySmartSuggestion,
  onSearchRoute,
  onGoSimpleMode,
  onGoAccessibility,
}) => {
  const hc = accessibility.highContrast;
  const [suggestions, setSuggestions] = useState<NominatimSuggestion[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const skipSearchRef = useRef(false);

  // Nominatim real geocoding with 400ms debounce
  useEffect(() => {
    if (skipSearchRef.current) {
      skipSearchRef.current = false;
      return;
    }

    const q = destinationText.trim();
    if (q.length < 3 || offlineMode) {
      setSuggestions([]);
      setSearchingPlaces(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const results = await searchPiuraPlaces(q);
        setSuggestions(results);
        setShowDropdown(results.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setSearchingPlaces(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [destinationText, offlineMode]);

  const gpsBadgeText =
    gpsStatus === 'locating'
      ? 'Obteniendo GPS...'
      : gpsStatus === 'gps'
        ? 'GPS real en Piura'
        : gpsStatus === 'manual'
          ? 'Origen ajustado manualmente'
          : 'Plaza de Armas (por defecto)';

  return (
    <div className="space-y-3.5">
      {/* Value Proposition Header */}
      <section
        aria-label="Propuesta de valor"
        className={`rounded-2xl p-3.5 ${
          hc
            ? 'bg-black border-2 border-[#FFD700] text-white'
            : 'bg-[#0B3B24] text-white'
        }`}
      >
        <p className={`text-[11px] font-bold mb-0.5 ${hc ? 'text-[#FFD700]' : 'text-[#A3E635]'}`}>
          InDrive Mototaxi · Piura
        </p>
        <h1 className="text-sm font-extrabold leading-snug text-balance">
          Llega seguro y a tiempo en Piura con ruta por IA, conductor verificado, tarifa fija y accesibilidad total
        </h1>
        <div
          className={`mt-2 pt-2 border-t flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold ${
            hc ? 'border-white/30 text-[#FFD700]' : 'border-white/15 text-[#D1FAE5]'
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Tarifa fija
          </span>
          <span aria-hidden="true">·</span>
          <span>Conductor verificado</span>
          <span aria-hidden="true">·</span>
          <span>Ruta con IA</span>
        </div>
      </section>

      {/* Interactive Real Leaflet Map of Piura */}
      <PiuraLeafletMap
        origin={originCoords}
        originLabel={originLabel}
        destination={destinationCoords}
        destinationLabel={destinationText || 'Destino en Piura'}
        routeBundle={routeBundle}
        mode="select"
        onOriginDragEnd={onOriginDragEnd}
        onMapPickDestination={(lat, lng) => {
          skipSearchRef.current = true;
          setShowDropdown(false);
          onMapPickDestination(lat, lng);
        }}
        offlineMode={offlineMode}
        highContrast={hc}
        heightClass="h-[185px]"
      />

      {/* Origin & Nominatim Destination Form (RF01) */}
      <section
        aria-label="Origen y destino del viaje"
        className={`rounded-2xl p-3.5 space-y-3 border ${
          hc ? 'bg-[#0A0A0A] border-2 border-white text-white' : 'bg-white border-[#D2DFD7]'
        }`}
      >
        {/* Origin with GPS button & draggable marker info */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label
              htmlFor="origin-select"
              className={`text-xs font-bold ${hc ? 'text-[#FFD700]' : 'text-[#0B3B24]'}`}
            >
              Origen ({gpsBadgeText})
            </label>
            <button
              type="button"
              onClick={onRequestGps}
              aria-label="Usar mi ubicación GPS actual"
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 ${
                hc
                  ? 'bg-[#FFD700] text-black'
                  : 'bg-[#ECFDF5] text-[#157347] border border-[#A7F3D0] hover:bg-[#D1FAE5]'
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mi GPS</span>
            </button>
          </div>

          <div className="relative">
            <MapPin
              className={`h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                hc ? 'text-[#FFD700]' : 'text-[#157347]'
              }`}
              aria-hidden="true"
            />
            <select
              id="origin-select"
              value={
                PIURA_ORIGINS.some((o) => o.label === originLabel) ? originLabel : '__custom__'
              }
              onChange={(e) => {
                const found = PIURA_ORIGINS.find((o) => o.label === e.target.value);
                if (found) onSelectOriginPreset(found.label, found.coords);
              }}
              aria-label="Seleccionar punto de origen en Piura"
              className={`w-full min-h-[46px] pl-9 pr-3 rounded-xl border text-xs font-semibold ${
                hc
                  ? 'bg-black text-white border-[#FFD700]'
                  : 'bg-[#F4F7F5] text-[#0B3B24] border-[#C9D8CE]'
              }`}
            >
              {!PIURA_ORIGINS.some((o) => o.label === originLabel) && (
                <option value="__custom__">{originLabel}</option>
              )}
              {PIURA_ORIGINS.map((o) => (
                <option key={o.label} value={o.label}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <p className={`text-[10px] mt-1 ${hc ? 'text-neutral-300' : 'text-[#5B7A68]'}`}>
            Puedes arrastrar el pin de origen directamente en el mapa.
          </p>
        </div>

        {/* Destination with OpenStreetMap Nominatim Autocomplete */}
        <div className="relative">
          <label
            htmlFor="destination-input"
            className={`block text-xs font-bold mb-1 ${hc ? 'text-[#FFD700]' : 'text-[#0B3B24]'}`}
          >
            ¿A dónde vas en Piura? (Buscador real de calles)
          </label>
          <div className="flex items-stretch gap-2">
            <div className="relative flex-1">
              <Navigation
                className={`h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                  hc ? 'text-[#FFD700]' : 'text-[#157347]'
                }`}
                aria-hidden="true"
              />
              <input
                id="destination-input"
                type="text"
                value={destinationText}
                onFocus={() => {
                  if (suggestions.length > 0) setShowDropdown(true);
                }}
                onChange={(e) => {
                  onChangeDestinationText(e.target.value);
                }}
                placeholder="Busca calle, av. o lugar en Piura..."
                aria-label="Buscar destino en Piura con OpenStreetMap"
                aria-autocomplete="list"
                className={`w-full min-h-[48px] pl-9 pr-8 rounded-xl border text-xs font-semibold ${
                  hc
                    ? 'bg-black text-white border-[#FFD700] placeholder:text-neutral-400'
                    : 'bg-[#F4F7F5] text-[#0B3B24] border-[#C9D8CE] placeholder:text-[#5B7A68]'
                }`}
              />
              {searchingPlaces && (
                <Loader2
                  className="h-4 w-4 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2 opacity-75"
                  aria-hidden="true"
                />
              )}
            </div>

            <button
              type="button"
              onClick={onOpenVoiceDictation}
              aria-label="Dictar destino por voz"
              className={`min-h-[48px] min-w-[48px] px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-colors shrink-0 ${
                hc
                  ? 'bg-[#FFD700] text-black border-2 border-[#FFD700]'
                  : 'bg-[#157347] text-white hover:bg-[#0B3B24]'
              }`}
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>Voz</span>
            </button>
          </div>

          {/* Nominatim Dropdown */}
          {showDropdown && suggestions.length > 0 && (
            <ul
              role="listbox"
              aria-label="Sugerencias de direcciones en Piura"
              className={`absolute left-0 right-0 z-30 mt-1 rounded-xl border shadow-lg max-h-48 overflow-y-auto ${
                hc
                  ? 'bg-black border-2 border-[#FFD700] text-white'
                  : 'bg-white border-[#C9D8CE] text-[#0B3B24]'
              }`}
            >
              {suggestions.map((item) => (
                <li key={item.placeId} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => {
                      skipSearchRef.current = true;
                      setShowDropdown(false);
                      onSelectNominatimDestination(item);
                    }}
                    className={`w-full min-h-[44px] px-3 py-2 text-left border-b last:border-b-0 transition-colors ${
                      hc
                        ? 'border-white/20 hover:bg-[#FFD700] hover:text-black'
                        : 'border-[#EBF1ED] hover:bg-[#ECFDF5]'
                    }`}
                  >
                    <span className="block text-xs font-extrabold truncate">{item.title}</span>
                    <span className="block text-[11px] opacity-80 truncate">{item.subtitle}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Quick Piura Presets */}
          <div className="mt-2.5 grid grid-cols-2 gap-1.5" role="group" aria-label="Destinos frecuentes en Piura">
            {PIURA_DESTINATIONS.map((dest) => {
              const active = selectedPresetId === dest.id;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    skipSearchRef.current = true;
                    setShowDropdown(false);
                    onSelectPresetDestination(dest);
                  }}
                  className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-left transition-colors ${
                    active
                      ? hc
                        ? 'bg-[#FFD700] text-black border-[#FFD700]'
                        : 'bg-[#ECFDF5] text-[#0B3B24] border-[#157347]'
                      : hc
                        ? 'bg-black text-white border-white/60 hover:border-[#FFD700]'
                        : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC] hover:border-[#157347]'
                  }`}
                >
                  <span className="block text-[11px] font-bold truncate">{dest.name}</span>
                  <span
                    className={`block text-[10px] font-mono-tabular ${
                      active
                        ? hc
                          ? 'text-black'
                          : 'text-[#157347]'
                        : hc
                          ? 'text-[#FFD700]'
                          : 'text-[#4A6B58]'
                    }`}
                  >
                    S/ {dest.fixedFareSoles.toFixed(2)} · {dest.optimalMinutes} min
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Smart History Suggestion Card (RF10) */}
      <section
        aria-label="Sugerencia inteligente por historial"
        className={`rounded-2xl p-3.5 border ${
          hc
            ? 'bg-[#111111] border-2 border-[#FFD700] text-white'
            : 'bg-[#FFFBEB] border-[#F59E0B] text-[#0B3B24]'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div
            className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
              hc ? 'bg-[#FFD700] text-black' : 'bg-[#F59E0B] text-[#0B3B24]'
            }`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-extrabold ${hc ? 'text-[#FFD700]' : 'text-[#92400E]'}`}>
              Sugerencia inteligente por historial
            </p>
            <p className="text-[11px] font-semibold mt-0.5 leading-relaxed">
              Casa → UTP Piura · 07:30 AM. La IA sugiere salir 10 min antes para evitar congestión en Av. Sánchez Cerro.
            </p>
            <button
              type="button"
              onClick={onApplySmartSuggestion}
              className={`mt-2 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                hc
                  ? 'bg-[#FFD700] text-black'
                  : 'bg-[#0B3B24] text-white hover:bg-[#157347]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Usar ruta sugerida (S/ 4.00)</span>
            </button>
          </div>
        </div>
      </section>

      {/* Primary Action */}
      <button
        type="button"
        onClick={onSearchRoute}
        disabled={routeLoading}
        className={`w-full min-h-[52px] px-5 py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.99] ${
          hc
            ? 'bg-[#FFD700] text-black border-2 border-white'
            : 'bg-[#A3E635] text-[#0B3B24] border-2 border-[#157347] hover:bg-[#95dc25]'
        }`}
      >
        {routeLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        ) : (
          <Navigation className="h-5 w-5" aria-hidden="true" />
        )}
        <span>{routeLoading ? 'Calculando ruta OSRM...' : 'Buscar mejor ruta'}</span>
      </button>

      {/* Two Clear Secondary Actions */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onGoSimpleMode}
          className={`min-h-[48px] px-3 py-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
            hc
              ? 'bg-black text-white border-2 border-white hover:border-[#FFD700]'
              : 'bg-white text-[#0B3B24] border-[#C9D8CE] hover:bg-[#EBF1ED]'
          }`}
        >
          <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Activar Modo Simple</span>
        </button>

        <button
          type="button"
          onClick={onGoAccessibility}
          className={`min-h-[48px] px-3 py-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
            hc
              ? 'bg-black text-[#FFD700] border-2 border-[#FFD700]'
              : 'bg-white text-[#0B3B24] border-[#C9D8CE] hover:bg-[#EBF1ED]'
          }`}
        >
          <Accessibility className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Accesibilidad y Asistencia</span>
        </button>
      </div>
    </div>
  );
};
