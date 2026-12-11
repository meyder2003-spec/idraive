import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck, Star, Volume2, X } from 'lucide-react';
import { VERIFIED_DRIVER } from '../../data/piuraData';
import { AccessibilitySettings, ComputedRouteBundle, LatLngPoint } from '../../types/app';
import { DriverAvatarSVG } from '../DriverAvatarSVG';
import { PiuraLeafletMap } from '../PiuraLeafletMap';

interface Screen2RouteConfirmProps {
  originCoords: LatLngPoint;
  originLabel: string;
  destinationCoords: LatLngPoint;
  destinationLabel: string;
  routeBundle: ComputedRouteBundle | null;
  routeLoading: boolean;
  accessibility: AccessibilitySettings;
  offlineMode: boolean;
  onConfirmTrip: () => void;
  onCancel: () => void;
  onAnnounceDetails: () => void;
}

export const Screen2RouteConfirm: React.FC<Screen2RouteConfirmProps> = ({
  originCoords,
  originLabel,
  destinationCoords,
  destinationLabel,
  routeBundle,
  routeLoading,
  accessibility,
  offlineMode,
  onConfirmTrip,
  onCancel,
  onAnnounceDetails,
}) => {
  const [selectedRoute, setSelectedRoute] = useState<'A' | 'B'>('A');
  const hc = accessibility.highContrast;

  const optMin = routeBundle?.routeA.durationMin ?? 9;
  const optKm = routeBundle?.routeA.distanceKm ?? 2.8;
  const congMin = routeBundle?.routeB.durationMin ?? optMin + 6;
  const savedMinutes = Math.max(2, congMin - optMin);
  const fixedFare = routeBundle?.fixedFareSoles ?? 4.0;

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold leading-tight">Ruta sugerida por IA</h1>
          <p className={`text-xs truncate ${hc ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
            {originLabel} → {destinationLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={onAnnounceDetails}
          aria-label="Escuchar tarifa, conductor y placa en voz alta"
          className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 shrink-0 ${
            hc
              ? 'bg-black text-[#FFD700] border-[#FFD700]'
              : 'bg-white text-[#157347] border-[#C9D8CE] hover:bg-[#ECFDF5]'
          }`}
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>Oír</span>
        </button>
      </div>

      {/* Real OSRM Interactive Map */}
      {routeLoading && !routeBundle ? (
        <div className="h-[210px] rounded-2xl border border-[#C9D8CE] bg-white flex flex-col items-center justify-center gap-2 text-xs font-bold">
          <Loader2 className="h-6 w-6 animate-spin text-[#157347]" />
          <span>Consultando rutas reales de Piura (OSRM)...</span>
        </div>
      ) : (
        <PiuraLeafletMap
          origin={originCoords}
          originLabel={originLabel}
          destination={destinationCoords}
          destinationLabel={destinationLabel}
          routeBundle={routeBundle}
          mode="compare"
          selectedRoute={selectedRoute}
          onSelectRoute={setSelectedRoute}
          offlineMode={offlineMode}
          highContrast={hc}
          heightClass="h-[210px]"
        />
      )}

      {/* Route A vs Route B Cards (RF02) */}
      <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label="Comparación de rutas reales">
        <button
          type="button"
          role="radio"
          aria-checked={selectedRoute === 'A'}
          onClick={() => setSelectedRoute('A')}
          className={`w-full min-h-[60px] p-3 rounded-2xl border text-left transition-all ${
            selectedRoute === 'A'
              ? hc
                ? 'bg-[#111111] border-2 border-[#FFD700] text-white'
                : 'bg-[#ECFDF5] border-2 border-[#157347] text-[#0B3B24]'
              : hc
                ? 'bg-black border border-white/50 text-white'
                : 'bg-white border-[#D8E2DC] text-[#0B3B24]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}
                aria-hidden="true"
              />
              Ruta A · Óptima IA (Verde)
            </span>
            <span className={`text-sm font-extrabold font-mono-tabular ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}>
              {optMin} min · {optKm} km
            </span>
          </div>
          <p className={`text-xs mt-1 ${hc ? 'text-neutral-200' : 'text-[#375142]'}`}>
            Vía {routeBundle?.routeA.summary ?? 'calles óptimas de Piura'}. Ahorras {savedMinutes} min.
          </p>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={selectedRoute === 'B'}
          onClick={() => setSelectedRoute('B')}
          className={`w-full min-h-[56px] p-3 rounded-2xl border text-left transition-all ${
            selectedRoute === 'B'
              ? hc
                ? 'bg-[#111111] border-2 border-[#FFD700] text-white'
                : 'bg-[#FFFBEB] border-2 border-[#F59E0B] text-[#0B3B24]'
              : hc
                ? 'bg-black border border-white/50 text-white'
                : 'bg-white border-[#D8E2DC] text-[#0B3B24]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold">
              <AlertTriangle
                className={`h-4 w-4 shrink-0 ${hc ? 'text-[#FFD700]' : 'text-[#D97706]'}`}
                aria-hidden="true"
              />
              Ruta B · Con tráfico (Ámbar)
            </span>
            <span className={`text-sm font-bold font-mono-tabular ${hc ? 'text-[#FFD700]' : 'text-[#B45309]'}`}>
              {congMin} min · {routeBundle?.routeB.distanceKm ?? optKm} km
            </span>
          </div>
          <p className={`text-xs mt-1 ${hc ? 'text-neutral-300' : 'text-[#5B7A68]'}`}>
            Vía {routeBundle?.routeB.summary ?? 'Av. Sullana con congestión'}.
          </p>
        </button>
      </div>

      {/* Fixed Guaranteed Fare (RF12) & Verified Driver Card (RF11) */}
      <section
        aria-label="Tarifa fija y conductor verificado"
        className={`rounded-2xl p-3.5 border space-y-3 ${
          hc ? 'bg-[#0A0A0A] border-2 border-white text-white' : 'bg-white border-[#D2DFD7]'
        }`}
      >
        <div
          className={`flex items-center justify-between gap-3 pb-2.5 border-b ${
            hc ? 'border-white/30' : 'border-[#EBF1ED]'
          }`}
        >
          <div>
            <p className={`text-xs font-bold ${hc ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
              Tarifa fija garantizada
            </p>
            <p className="text-[11px] opacity-80">Calculada sobre {optKm} km reales</p>
          </div>
          <p
            className={`text-2xl font-extrabold font-mono-tabular ${
              hc ? 'text-[#FFD700]' : 'text-[#0B3B24]'
            }`}
          >
            S/ {fixedFare.toFixed(2)} fija
          </p>
        </div>

        <div className="flex items-center gap-3">
          <DriverAvatarSVG variant="carlos" highContrast={hc} size={48} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-extrabold">{VERIFIED_DRIVER.name}</span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  hc ? 'text-[#FFD700]' : 'text-[#157347]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verificado
              </span>
            </div>
            <p className={`text-xs mt-0.5 ${hc ? 'text-neutral-200' : 'text-[#375142]'}`}>
              {VERIFIED_DRIVER.vehicleModel}
            </p>
            <div className="flex items-center gap-2 mt-1 text-xs font-semibold flex-wrap">
              <span
                className={`font-mono-tabular font-bold px-2 py-0.5 rounded-md border ${
                  hc
                    ? 'bg-[#FFD700] text-black border-[#FFD700]'
                    : 'bg-[#F4F7F5] text-[#0B3B24] border-[#C9D8CE]'
                }`}
              >
                Placa: {VERIFIED_DRIVER.plate}
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tabular">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                {VERIFIED_DRIVER.rating} · {VERIFIED_DRIVER.totalTrips.toLocaleString('es-PE')} viajes
              </span>
            </div>
          </div>
        </div>

        {(accessibility.needsBoardingHelp || accessibility.hasFoldableWheelchair) && (
          <div
            className={`rounded-xl p-2.5 text-xs font-semibold ${
              hc
                ? 'bg-[#111111] border border-[#FFD700] text-[#FFD700]'
                : 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#0B3B24]'
            }`}
          >
            Asistencia inclusiva confirmada con el conductor antes del recojo.
          </div>
        )}
      </section>

      {/* Primary & Cancel Actions */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className={`min-h-[50px] px-4 py-3 rounded-2xl border text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
            hc
              ? 'bg-black text-white border-2 border-white hover:border-[#FFD700]'
              : 'bg-white text-[#0B3B24] border-[#C9D8CE] hover:bg-[#F4F7F5]'
          }`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
          <span>Cancelar</span>
        </button>

        <button
          type="button"
          onClick={onConfirmTrip}
          className={`flex-1 min-h-[50px] px-5 py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-transform active:scale-[0.99] ${
            hc
              ? 'bg-[#FFD700] text-black border-2 border-white'
              : 'bg-[#157347] text-white hover:bg-[#0B3B24]'
          }`}
        >
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span>Confirmar viaje</span>
        </button>
      </div>
    </div>
  );
};
