import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  PhoneCall,
  Share2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { VERIFIED_DRIVER } from '../../data/piuraData';
import { AccessibilitySettings, ComputedRouteBundle, LatLngPoint } from '../../types/app';
import { DriverAvatarSVG } from '../DriverAvatarSVG';
import { PiuraLeafletMap } from '../PiuraLeafletMap';

interface Screen5SafetySOSProps {
  originCoords: LatLngPoint;
  originLabel: string;
  destinationCoords: LatLngPoint;
  destinationLabel: string;
  routeBundle: ComputedRouteBundle | null;
  accessibility: AccessibilitySettings;
  offlineMode: boolean;
  sosActive: boolean;
  shareLive: boolean;
  onToggleShareLive: () => void;
  onActivateSos: () => void;
  onCancelSos: () => void;
  onBackToTrip: () => void;
}

export const Screen5SafetySOS: React.FC<Screen5SafetySOSProps> = ({
  originCoords,
  originLabel,
  destinationCoords,
  destinationLabel,
  routeBundle,
  accessibility,
  offlineMode,
  sosActive,
  shareLive,
  onToggleShareLive,
  onActivateSos,
  onCancelSos,
  onBackToTrip,
}) => {
  const hc = accessibility.highContrast;
  const [holdProgress, setHoldProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const holdDoneRef = useRef(false);

  const etaMin = routeBundle?.routeA.durationMin ?? 9;
  const etaClock = new Date(Date.now() + etaMin * 60000).toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const mototaxiPreviewPos = useMemo<LatLngPoint>(() => {
    const coords = routeBundle?.routeA?.coords;
    if (coords && coords.length > 2) {
      const mid = coords[Math.floor(coords.length * 0.45)];
      return { lat: mid[0], lng: mid[1] };
    }
    return originCoords;
  }, [routeBundle, originCoords]);

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  const startHold = () => {
    if (sosActive) return;
    holdDoneRef.current = false;
    setHoldProgress(8);
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);

    holdIntervalRef.current = setInterval(() => {
      setHoldProgress((prev) => {
        const next = prev + 10;
        if (next >= 100) {
          if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
          holdDoneRef.current = true;
          onActivateSos();
          return 100;
        }
        return next;
      });
    }, 180);
  };

  const endHold = () => {
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    if (!holdDoneRef.current) {
      setHoldProgress(0);
    }
  };

  const handleCopyLink = () => {
    try {
      navigator.clipboard?.writeText(`https://indrive-piura.app/live/${VERIFIED_DRIVER.plate}`);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-extrabold leading-tight">Viaje Seguro y SOS</h1>
          <p className={`text-xs ${hc ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
            Protección activa durante todo tu recorrido
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToTrip}
          className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1 ${
            hc ? 'bg-black text-white border-white' : 'bg-white text-[#0B3B24] border-[#C9D8CE]'
          }`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver al viaje</span>
        </button>
      </div>

      {/* Permanent Verified Driver & Plate Summary (RF11) */}
      <section
        aria-label="Resumen permanente del conductor y placa"
        className={`rounded-2xl p-3.5 border flex items-center gap-3 ${
          hc ? 'bg-[#0A0A0A] border-2 border-[#FFD700] text-white' : 'bg-white border-[#D2DFD7]'
        }`}
      >
        <DriverAvatarSVG variant="carlos" highContrast={hc} size={46} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold">{VERIFIED_DRIVER.name}</span>
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}
              aria-hidden="true"
            />
          </div>
          <p className="text-xs opacity-85 truncate">{VERIFIED_DRIVER.vehicleModel}</p>
        </div>
        <div
          className={`px-3 py-1.5 rounded-xl font-mono-tabular text-xs font-extrabold border ${
            hc
              ? 'bg-[#FFD700] text-black border-[#FFD700]'
              : 'bg-[#0B3B24] text-[#A3E635] border-[#0B3B24]'
          }`}
        >
          {VERIFIED_DRIVER.plate}
        </div>
      </section>

      {/* Share Live Trip Toggle + Family Preview (RF13) */}
      <section
        aria-label="Compartir viaje en vivo con contacto de confianza"
        className={`rounded-2xl p-4 border space-y-3 ${
          hc ? 'bg-[#0A0A0A] border-2 border-white text-white' : 'bg-white border-[#D2DFD7]'
        }`}
      >
        <button
          type="button"
          role="switch"
          aria-checked={shareLive}
          onClick={onToggleShareLive}
          className="w-full min-h-[48px] flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2.5">
            <Share2
              className={`h-5 w-5 shrink-0 ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-extrabold">Compartir viaje en vivo</p>
              <p className={`text-xs ${hc ? 'text-neutral-300' : 'text-[#4A6B58]'}`}>
                Contacto de confianza: Mamá (+51 968 412 890)
              </p>
            </div>
          </div>
          <span
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
              shareLive
                ? hc
                  ? 'bg-[#FFD700] text-black'
                  : 'bg-[#157347] text-white'
                : hc
                  ? 'bg-black text-white border border-white'
                  : 'bg-[#EBF1ED] text-[#4A6B58]'
            }`}
          >
            {shareLive ? 'ACTIVO' : 'INACTIVO'}
          </span>
        </button>

        {shareLive && (
          <div
            className={`rounded-2xl p-3 border space-y-2.5 ${
              hc ? 'bg-black border-[#FFD700]' : 'bg-[#F4F7F5] border-[#C9D8CE]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-4 w-4" aria-hidden="true" />
                Vista previa de Mamá:
              </span>
              <span className="font-mono-tabular">Llegada aprox: {etaClock}</span>
            </div>

            <PiuraLeafletMap
              origin={originCoords}
              originLabel={originLabel}
              destination={destinationCoords}
              destinationLabel={destinationLabel}
              routeBundle={routeBundle}
              mode="family-preview"
              mototaxiPosition={mototaxiPreviewPos}
              offlineMode={offlineMode}
              highContrast={hc}
              heightClass="h-[160px]"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono-tabular truncate opacity-85">
                indrive-piura.app/live/{VERIFIED_DRIVER.plate}
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 shrink-0 ${
                  hc ? 'bg-[#FFD700] text-black' : 'bg-[#0B3B24] text-white'
                }`}
              >
                {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedLink ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Emergency SOS Button or Active SOS Alert (RF13) */}
      {sosActive ? (
        <section
          role="alert"
          aria-live="assertive"
          className="rounded-2xl p-4 bg-[#DC2626] text-white border-2 border-white space-y-3 shadow-lg"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-8 w-8 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold">ALERTA SOS ACTIVADA</h2>
              <p className="text-xs mt-1 leading-relaxed">
                Ubicación GPS en vivo, placa {VERIFIED_DRIVER.plate} y audio de respaldo enviados a Mamá y Central de Seguridad Piura.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-black/25 p-2.5 text-xs font-mono-tabular flex items-center justify-between">
            <span>
              GPS: {mototaxiPreviewPos.lat.toFixed(4)}, {mototaxiPreviewPos.lng.toFixed(4)}
            </span>
            <span className="inline-flex items-center gap-1 font-bold">
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              Central 105
            </span>
          </div>

          <button
            type="button"
            onClick={onCancelSos}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-white text-[#DC2626] text-xs font-extrabold hover:bg-neutral-100 transition-colors"
          >
            Cancelar alerta (fue accidental)
          </button>
        </section>
      ) : (
        <div className="pt-1 flex flex-col items-center space-y-2">
          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            onClick={() => {
              if (!holdDoneRef.current) onActivateSos();
            }}
            aria-label="Botón de emergencia SOS. Mantén 2 segundos o presiona para enviar alerta GPS."
            className="relative h-36 w-36 rounded-full bg-[#DC2626] text-white flex flex-col items-center justify-center gap-1 shadow-lg border-4 border-white active:scale-95 transition-transform focus-visible:ring-4 focus-visible:ring-amber-400"
          >
            {holdProgress > 0 && (
              <svg
                className="absolute inset-0 h-full w-full -rotate-90 pointer-events-none"
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="#FFD700"
                  strokeWidth="6"
                  strokeDasharray="289"
                  strokeDashoffset={289 - (289 * holdProgress) / 100}
                />
              </svg>
            )}
            <ShieldAlert className="h-9 w-9" aria-hidden="true" />
            <span className="text-xl font-extrabold tracking-tight">SOS</span>
            <span className="text-[11px] font-bold px-3 leading-tight">
              Mantén 2s o presiona
            </span>
          </button>
          <p className={`text-xs text-center ${hc ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
            Envía tu ruta y placa al instante a Mamá y Central Piura
          </p>
        </div>
      )}
    </div>
  );
};
