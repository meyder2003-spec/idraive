import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ClipboardList,
  Mic,
  Navigation,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AccessibilitySettings, ComputedRouteBundle, LatLngPoint } from '../../types/app';
import { PiuraLeafletMap } from '../PiuraLeafletMap';

interface Screen4SimpleModeProps {
  originCoords: LatLngPoint;
  originLabel: string;
  destinationCoords: LatLngPoint;
  destinationLabel: string;
  routeBundle: ComputedRouteBundle | null;
  accessibility: AccessibilitySettings;
  offlineMode: boolean;
  onToggleOffline: () => void;
  onStartSimpleNav: () => void;
  onReportTraffic: () => void;
  onOpenVoiceCommand: () => void;
  onOpenDriverRequests: () => void;
  onExitSimpleMode: () => void;
}

export const Screen4SimpleMode: React.FC<Screen4SimpleModeProps> = ({
  originCoords,
  originLabel,
  destinationCoords,
  destinationLabel,
  routeBundle,
  accessibility,
  offlineMode,
  onToggleOffline,
  onStartSimpleNav,
  onReportTraffic,
  onOpenVoiceCommand,
  onOpenDriverRequests,
  onExitSimpleMode,
}) => {
  const hc = accessibility.highContrast;
  const [navActive, setNavActive] = useState(false);
  const [trafficReported, setTrafficReported] = useState(false);

  const cachedSteps = useMemo(() => {
    if (routeBundle?.routeA?.steps && routeBundle.routeA.steps.length > 0) {
      return routeBundle.routeA.steps;
    }
    return [
      'Sigue recto 300 m por Calle Lima',
      'Gira a la derecha en Av. Loreto',
      `Llegada a ${destinationLabel}`,
    ];
  }, [routeBundle, destinationLabel]);

  const mototaxiPreviewPos = useMemo<LatLngPoint>(() => {
    const coords = routeBundle?.routeA?.coords;
    if (coords && coords.length > 2) {
      const mid = coords[Math.floor(coords.length * 0.25)];
      return { lat: mid[0], lng: mid[1] };
    }
    return originCoords;
  }, [routeBundle, originCoords]);

  const handleGoDestination = () => {
    setNavActive(true);
    onStartSimpleNav();
  };

  const handleWarnTraffic = () => {
    setTrafficReported(true);
    onReportTraffic();
  };

  return (
    <div className="space-y-3.5">
      {/* Header for Don Pedro / Simple Mode */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-extrabold leading-tight">Modo Simple</h1>
          <p className={`text-xs font-semibold ${hc ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
            Don Pedro (58 años) · Botones grandes
          </p>
        </div>
        <button
          type="button"
          onClick={onExitSimpleMode}
          className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1 ${
            hc
              ? 'bg-black text-white border-white'
              : 'bg-white text-[#0B3B24] border-[#C9D8CE]'
          }`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Estándar</span>
        </button>
      </div>

      {/* Offline / Data Saver Toggle (RF08) */}
      <button
        type="button"
        role="switch"
        aria-checked={offlineMode}
        onClick={onToggleOffline}
        className={`w-full min-h-[54px] px-4 py-2.5 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition-colors ${
          offlineMode
            ? hc
              ? 'bg-[#FFD700] text-black border-white'
              : 'bg-[#FFFBEB] text-[#0B3B24] border-[#F59E0B]'
            : hc
              ? 'bg-[#111111] text-white border-white/70'
              : 'bg-white text-[#0B3B24] border-[#C9D8CE]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {offlineMode ? (
            <WifiOff className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <Wifi className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <div className="min-w-0">
            <p className="text-xs font-extrabold">
              {offlineMode
                ? 'Ruta guardada offline - Seguimos guiando sin datos'
                : 'Modo Ahorro / Sin Señal'}
            </p>
            <p className="text-[11px] opacity-85">
              {offlineMode
                ? 'Última ruta OSRM y pasos en memoria'
                : 'Toca para mantener ruta e indicaciones sin internet'}
            </p>
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0 ${
            offlineMode
              ? 'bg-[#0B3B24] text-white'
              : hc
                ? 'bg-white text-black'
                : 'bg-[#EBF1ED] text-[#0B3B24]'
          }`}
        >
          {offlineMode ? 'OFFLINE' : '4G'}
        </span>
      </button>

      {/* Cached Leaflet Route Map */}
      <PiuraLeafletMap
        origin={originCoords}
        originLabel={originLabel}
        destination={destinationCoords}
        destinationLabel={destinationLabel}
        routeBundle={routeBundle}
        mode="simple"
        mototaxiPosition={mototaxiPreviewPos}
        offlineMode={offlineMode}
        highContrast={hc}
        heightClass="h-[155px]"
      />

      {/* Step-by-step Cached Offline Instructions (RF08) */}
      {(offlineMode || navActive) && (
        <section
          aria-label="Indicaciones paso a paso en caché"
          className={`rounded-2xl p-3.5 border-2 space-y-1.5 ${
            hc
              ? 'bg-black border-[#FFD700] text-white'
              : 'bg-[#ECFDF5] border-[#157347] text-[#0B3B24]'
          }`}
        >
          <p className={`text-xs font-extrabold ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}>
            {offlineMode
              ? `Guía offline hacia ${destinationLabel}:`
              : `Indicaciones hacia ${destinationLabel}:`}
          </p>
          <ol className="space-y-1 text-xs font-bold list-decimal list-inside">
            {cachedSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      {/* 3 Giant High-Contrast Controls (RF07) */}
      <div className="space-y-2.5" role="group" aria-label="Controles gigantes de Modo Simple">
        <button
          type="button"
          onClick={handleGoDestination}
          className={`w-full min-h-[68px] px-5 py-3.5 rounded-2xl text-lg font-extrabold flex items-center justify-center gap-3 shadow-sm transition-transform active:scale-[0.98] ${
            hc
              ? 'bg-[#FFD700] text-black border-2 border-white'
              : 'bg-[#157347] text-white hover:bg-[#0B3B24]'
          }`}
        >
          <Navigation className="h-7 w-7 shrink-0" aria-hidden="true" />
          <span>IR AL DESTINO</span>
        </button>

        <button
          type="button"
          onClick={handleWarnTraffic}
          className={`w-full min-h-[64px] px-5 py-3.5 rounded-2xl text-lg font-extrabold flex items-center justify-center gap-3 shadow-sm border-2 transition-transform active:scale-[0.98] ${
            hc
              ? 'bg-black text-[#FFD700] border-[#FFD700]'
              : 'bg-[#F59E0B] text-[#0B3B24] border-[#D97706] hover:bg-[#FBBF24]'
          }`}
        >
          <AlertTriangle className="h-7 w-7 shrink-0" aria-hidden="true" />
          <span>{trafficReported ? 'TRÁFICO REPORTADO ✓' : 'AVISAR TRÁFICO'}</span>
        </button>

        <div className="pt-1 flex flex-col items-center">
          <button
            type="button"
            onClick={onOpenVoiceCommand}
            aria-label="Toca y habla por voz para dar un comando"
            className={`h-28 w-28 rounded-full flex flex-col items-center justify-center gap-1 text-center px-3 shadow-md border-4 transition-transform active:scale-[0.96] ${
              hc
                ? 'bg-[#FFD700] text-black border-white'
                : 'bg-[#0B3B24] text-white border-[#A3E635] hover:bg-[#157347]'
            }`}
          >
            <Mic className="h-8 w-8 shrink-0" aria-hidden="true" />
            <span className="text-[11px] font-extrabold leading-tight">
              TOCA Y HABLA (VOZ)
            </span>
          </button>
        </div>
      </div>

      {/* Link to Driver Inclusive Request (Screen 8) */}
      <button
        type="button"
        onClick={onOpenDriverRequests}
        className={`w-full min-h-[48px] px-4 py-2 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 ${
          hc
            ? 'bg-black text-white border-white hover:border-[#FFD700]'
            : 'bg-white text-[#0B3B24] border-[#C9D8CE] hover:bg-[#F4F7F5]'
        }`}
      >
        <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Ver solicitud de viaje entrante (Modo Conductor)</span>
      </button>
    </div>
  );
};
