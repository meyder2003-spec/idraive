import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Navigation,
  Share2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { VERIFIED_DRIVER } from '../../data/piuraData';
import { AccessibilitySettings, ComputedRouteBundle, LatLngPoint } from '../../types/app';
import { fetchDetourFromPosition } from '../../utils/piuraRouting';
import { PiuraLeafletMap } from '../PiuraLeafletMap';

interface Screen3LiveTripProps {
  originCoords: LatLngPoint;
  originLabel: string;
  destinationCoords: LatLngPoint;
  destinationLabel: string;
  routeBundle: ComputedRouteBundle | null;
  accessibility: AccessibilitySettings;
  offlineMode: boolean;
  congestionTriggered: boolean;
  onTriggerCongestion: () => void;
  onOpenSafety: (triggerSos: boolean) => void;
  onFinishTrip: (actualMinutes: number, savedMinutes: number) => void;
}

function interpolateCoords(coords: [number, number][], progress: number): LatLngPoint {
  if (coords.length === 0) return { lat: -5.1945, lng: -80.6328 };
  if (coords.length === 1) return { lat: coords[0][0], lng: coords[0][1] };

  const clamped = Math.max(0, Math.min(1, progress));
  const exactIdx = clamped * (coords.length - 1);
  const idx = Math.floor(exactIdx);
  const nextIdx = Math.min(coords.length - 1, idx + 1);
  const frac = exactIdx - idx;

  return {
    lat: coords[idx][0] + (coords[nextIdx][0] - coords[idx][0]) * frac,
    lng: coords[idx][1] + (coords[nextIdx][1] - coords[idx][1]) * frac,
  };
}

export const Screen3LiveTrip: React.FC<Screen3LiveTripProps> = ({
  originCoords,
  originLabel,
  destinationCoords,
  destinationLabel,
  routeBundle,
  accessibility,
  offlineMode,
  congestionTriggered,
  onTriggerCongestion,
  onOpenSafety,
  onFinishTrip,
}) => {
  const hc = accessibility.highContrast;
  const baseCoords = useMemo<[number, number][]>(
    () =>
      routeBundle?.routeA.coords ?? [
        [originCoords.lat, originCoords.lng],
        [destinationCoords.lat, destinationCoords.lng],
      ],
    [routeBundle, originCoords, destinationCoords]
  );

  const initialDurationMin = routeBundle?.routeA.durationMin ?? 9;

  const [activeCoords, setActiveCoords] = useState<[number, number][]>(baseCoords);
  const [congestedSegment, setCongestedSegment] = useState<[number, number][]>([]);
  const [congestionPoint, setCongestionPoint] = useState<LatLngPoint | null>(null);
  const [progress, setProgress] = useState(0.05);
  const [recalculating, setRecalculating] = useState(false);
  const [recalcLatencySec, setRecalcLatencySec] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(initialDurationMin * 60);

  const autoTriggeredRef = useRef(false);
  const finishedRef = useRef(false);
  const currentPosRef = useRef<LatLngPoint>(interpolateCoords(baseCoords, 0.05));

  // Keep current position synced for detour recalculation
  const mototaxiPosition = useMemo(
    () => interpolateCoords(activeCoords, progress),
    [activeCoords, progress]
  );

  useEffect(() => {
    currentPosRef.current = mototaxiPosition;
  }, [mototaxiPosition]);

  // Smooth point-by-point animation along the real OSRM polyline coordinates
  useEffect(() => {
    const stepMs = 260;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(1, prev + 0.014);
        if (next >= 1 && !finishedRef.current) {
          finishedRef.current = true;
          setTimeout(() => {
            onFinishTrip(initialDurationMin, 6);
          }, 500);
        }
        return next;
      });
      setRemainingSeconds((prev) => Math.max(0, prev - 14));
    }, stepMs);

    return () => clearInterval(interval);
  }, [initialDurationMin, onFinishTrip]);

  // Auto-trigger congestion simulation at 6 seconds if user hasn't clicked manually
  useEffect(() => {
    if (congestionTriggered || autoTriggeredRef.current) return;
    const timer = setTimeout(() => {
      if (!autoTriggeredRef.current) {
        autoTriggeredRef.current = true;
        handleSimulateCongestion();
      }
    }, 6000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [congestionTriggered]);

  const handleSimulateCongestion = async () => {
    if (congestionTriggered || recalculating) return;
    autoTriggeredRef.current = true;
    setRecalculating(true);
    const startMs = performance.now();

    // Mark red congested segment directly ahead on the current route
    const idxNow = Math.floor(progress * (activeCoords.length - 1));
    const segStart = Math.min(activeCoords.length - 2, idxNow + 1);
    const segEnd = Math.min(
      activeCoords.length,
      segStart + Math.max(3, Math.floor(activeCoords.length * 0.25))
    );
    const redSeg = activeCoords.slice(segStart, segEnd);
    const currentCoord = currentPosRef.current;

    const detourCoords = await fetchDetourFromPosition(
      currentCoord,
      destinationCoords,
      routeBundle?.routeB.coords ?? [],
      offlineMode
    );

    const elapsedSec = Math.max(0.6, Number(((performance.now() - startMs) / 1000).toFixed(1)));

    setCongestedSegment(redSeg.length > 1 ? redSeg : activeCoords.slice(idxNow));
    if (redSeg.length > 0) {
      setCongestionPoint({ lat: redSeg[0][0], lng: redSeg[0][1] });
    }
    setActiveCoords(detourCoords);
    setProgress(0.02); // Continue smoothly from current location along new detour path
    setRecalcLatencySec(Math.min(1.9, elapsedSec));
    setRecalculating(false);
    onTriggerCongestion();
  };

  const etaMin = Math.max(1, Math.ceil(remainingSeconds / 60));

  return (
    <div className="space-y-3">
      {/* Live ETA & Driver Strip (RF06) */}
      <section
        aria-label="Estado del viaje en vivo"
        className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 ${
          hc ? 'bg-black border-2 border-[#FFD700] text-white' : 'bg-[#0B3B24] text-white'
        }`}
      >
        <div className="min-w-0">
          <p className={`text-xs font-bold ${hc ? 'text-[#FFD700]' : 'text-[#A3E635]'}`}>
            Viaje en curso · Placa {VERIFIED_DRIVER.plate}
          </p>
          <p className="text-sm font-extrabold truncate">Hacia {destinationLabel}</p>
        </div>
        <div
          className={`rounded-xl px-3 py-1.5 text-right shrink-0 ${
            hc ? 'bg-[#FFD700] text-black' : 'bg-[#157347] text-white'
          }`}
        >
          <span className="block text-[10px] font-bold uppercase">ETA</span>
          <span className="text-lg font-extrabold font-mono-tabular leading-none">
            {etaMin} min
          </span>
        </div>
      </section>

      {/* Visual + Haptic Rerouting Banner (RF03, RF04, RF05) */}
      {congestionTriggered ? (
        <div
          role="alert"
          aria-live="assertive"
          className={`rounded-2xl p-3 border-2 flex items-start gap-2.5 ${
            hc
              ? 'bg-[#FFD700] text-black border-white'
              : 'bg-[#FFFBEB] text-[#0B3B24] border-[#F59E0B]'
          }`}
        >
          <AlertTriangle
            className={`h-5 w-5 shrink-0 mt-0.5 ${hc ? 'text-black' : 'text-[#D97706]'}`}
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-extrabold">Congestión adelante detectada</p>
              <span
                className={`text-xs font-extrabold font-mono-tabular ${
                  hc ? 'text-black' : 'text-[#157347]'
                }`}
              >
                Ahorras 6 min
              </span>
            </div>
            <p className="text-xs font-semibold mt-0.5">
              Tramo rojo bloqueado. Desviando por ruta alterna (recálculo {recalcLatencySec ?? 1.1} s).
            </p>
          </div>
        </div>
      ) : (
        <div
          className={`rounded-2xl p-2.5 border flex items-center justify-between gap-2 ${
            hc
              ? 'bg-[#111111] border border-white text-white'
              : 'bg-white border-[#D2DFD7] text-[#0B3B24]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Navigation
              className={`h-4 w-4 shrink-0 ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}
              aria-hidden="true"
            />
            <span>Mototaxi avanzando por ruta OSRM en Piura</span>
          </div>
          <Clock className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
        </div>
      )}

      {/* Real Animated Leaflet Map */}
      <PiuraLeafletMap
        origin={originCoords}
        originLabel={originLabel}
        destination={destinationCoords}
        destinationLabel={destinationLabel}
        routeBundle={routeBundle}
        mode="live"
        mototaxiPosition={mototaxiPosition}
        activeLiveCoords={activeCoords}
        congestedSegment={congestedSegment}
        congestionPoint={congestionPoint}
        congestionTriggered={congestionTriggered}
        recalculating={recalculating}
        offlineMode={offlineMode}
        highContrast={hc}
        heightClass="h-[225px]"
      />

      {/* Demo Simulator Button for Congestion */}
      <div>
        {!congestionTriggered ? (
          <button
            type="button"
            onClick={handleSimulateCongestion}
            disabled={recalculating}
            className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-colors ${
              hc
                ? 'bg-[#FFD700] text-black border-white'
                : 'bg-[#FEF3C7] text-[#78350F] border-[#F59E0B] hover:bg-[#FDE68A]'
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {recalculating
                ? 'Detectando congestión y recalculando...'
                : 'Simular congestión adelante'}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onFinishTrip(initialDurationMin, 6)}
            className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 transition-colors ${
              hc
                ? 'bg-[#FFD700] text-black border-2 border-white'
                : 'bg-[#A3E635] text-[#0B3B24] border-2 border-[#157347] hover:bg-[#95dc25]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Llegar a destino y ver métricas</span>
          </button>
        )}
      </div>

      {/* Persistent Accessible Safety Actions (RF13) */}
      <div className="grid grid-cols-2 gap-2.5 pt-0.5">
        <button
          type="button"
          onClick={() => onOpenSafety(false)}
          className={`min-h-[48px] px-3 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
            hc
              ? 'bg-black text-white border-2 border-white hover:border-[#FFD700]'
              : 'bg-white text-[#0B3B24] border-[#C9D8CE] hover:bg-[#F4F7F5]'
          }`}
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Compartir viaje</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenSafety(true)}
          aria-label="Activar botón de emergencia SOS Pánico"
          className="min-h-[48px] px-3 py-2.5 rounded-2xl bg-[#DC2626] text-white border-2 border-[#DC2626] text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-[#B91C1C] transition-colors"
        >
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>SOS Pánico</span>
        </button>
      </div>
    </div>
  );
};
