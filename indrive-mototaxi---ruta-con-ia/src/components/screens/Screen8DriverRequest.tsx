import React, { useState } from 'react';
import {
  Accessibility,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Navigation,
  TrendingUp,
  Volume2,
  XCircle,
} from 'lucide-react';
import { AccessibilitySettings, ProfileId } from '../../types/app';
import { DriverAvatarSVG } from '../DriverAvatarSVG';

interface Screen8DriverRequestProps {
  activeProfile: ProfileId;
  originLabel: string;
  destinationLabel: string;
  distanceKm: number;
  fixedFareSoles: number;
  accessibility: AccessibilitySettings;
  driverStats: { trips: number; earnings: number; savedMinutes: number };
  onAcceptRequest: () => void;
  onRejectRequest: () => void;
}

export const Screen8DriverRequest: React.FC<Screen8DriverRequestProps> = ({
  activeProfile,
  originLabel,
  destinationLabel,
  distanceKm,
  fixedFareSoles,
  accessibility,
  driverStats,
  onAcceptRequest,
  onRejectRequest,
}) => {
  const hc = accessibility.highContrast;
  const [simulatedPassenger, setSimulatedPassenger] = useState<'rosa' | 'marco' | 'camila'>(
    activeProfile === ProfileId.ROSA
      ? 'rosa'
      : activeProfile === ProfileId.MARCO ||
          accessibility.needsBoardingHelp ||
          accessibility.hasFoldableWheelchair
        ? 'marco'
        : 'rosa'
  );
  const [rejectedFeedback, setRejectedFeedback] = useState(false);

  const passengerMeta = {
    rosa: {
      name: 'Rosa Q.',
      badge: 'Baja visión · Guía por voz',
      alertTitle: 'Pasajera con baja visión: hable al llegar',
      alertDetail:
        accessibility.driverNote ||
        'Confirme su nombre y la placa A1B-234 en voz clara al detenerse.',
      avatar: 'rosa' as const,
      isInclusive: true,
    },
    marco: {
      name: 'Marco T.',
      badge: 'Silla de ruedas plegable',
      alertTitle: 'Pasajero con silla de ruedas plegable: requiere ayuda al abordar',
      alertDetail:
        accessibility.driverNote ||
        'Espere en la puerta por favor y ayude a guardar la silla plegable.',
      avatar: 'marco' as const,
      isInclusive: true,
    },
    camila: {
      name: 'Camila R.',
      badge: 'Pasajera frecuente UTP',
      alertTitle: 'Viaje estándar con tarifa fija',
      alertDetail: 'Recojo rápido en el punto indicado.',
      avatar: 'camila' as const,
      isInclusive: false,
    },
  }[simulatedPassenger];

  const handleReject = () => {
    setRejectedFeedback(true);
    setTimeout(() => {
      setRejectedFeedback(false);
      setSimulatedPassenger((prev) => (prev === 'rosa' ? 'marco' : 'rosa'));
      onRejectRequest();
    }, 800);
  };

  return (
    <div className="space-y-4">
      {/* Daily Driver Productivity Counter (RF07) */}
      <section
        aria-label="Productividad diaria del conductor"
        className={`rounded-2xl p-3.5 ${
          hc ? 'bg-black border-2 border-[#FFD700] text-white' : 'bg-[#0B3B24] text-white'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className={`text-xs font-extrabold ${hc ? 'text-[#FFD700]' : 'text-[#A3E635]'}`}>
            Modo Conductor · Don Pedro
          </span>
          <TrendingUp className="h-4 w-4 opacity-80" aria-hidden="true" />
        </div>
        <p className="text-sm font-extrabold font-mono-tabular">
          Hoy: {driverStats.trips} viajes · S/ {driverStats.earnings.toFixed(2)} ·{' '}
          {driverStats.savedMinutes} min evitados en tráfico
        </p>
      </section>

      {/* Quick switch to preview Rosa vs Marco inclusive requests */}
      <div className="flex items-center gap-1.5" role="group" aria-label="Simular pasajero solicitante">
        {(
          [
            { id: 'rosa', label: 'Solicitud Rosa (Visual)' },
            { id: 'marco', label: 'Solicitud Marco (Motriz)' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSimulatedPassenger(item.id)}
            className={`flex-1 min-h-[40px] px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-colors ${
              simulatedPassenger === item.id
                ? hc
                  ? 'bg-[#FFD700] text-black border-white'
                  : 'bg-[#157347] text-white border-[#157347]'
                : hc
                  ? 'bg-black text-white border-white/50'
                  : 'bg-white text-[#0B3B24] border-[#D8E2DC]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Incoming Inclusive Trip Request Card (RF14) */}
      <section
        aria-label="Solicitud de viaje entrante"
        className={`rounded-2xl p-4 border-2 space-y-3.5 ${
          hc ? 'bg-[#0A0A0A] border-[#FFD700] text-white' : 'bg-white border-[#157347]'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <DriverAvatarSVG variant={passengerMeta.avatar} highContrast={hc} size={50} />
            <div className="min-w-0">
              <p className="text-base font-extrabold truncate">{passengerMeta.name}</p>
              <p className={`text-xs font-semibold ${hc ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
                {passengerMeta.badge}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p
              className={`text-xl font-extrabold font-mono-tabular ${
                hc ? 'text-[#FFD700]' : 'text-[#157347]'
              }`}
            >
              S/ {fixedFareSoles.toFixed(2)}
            </p>
            <p className="text-[11px] font-bold opacity-80">Ganancia fija</p>
          </div>
        </div>

        {/* Highlighted Pre-Accept Accessibility Alert */}
        {passengerMeta.isInclusive && (
          <div
            role="alert"
            className={`rounded-2xl p-3.5 border-2 flex items-start gap-2.5 ${
              hc
                ? 'bg-[#FFD700] text-black border-white'
                : 'bg-[#FFFBEB] text-[#0B3B24] border-[#F59E0B]'
            }`}
          >
            {simulatedPassenger === 'rosa' ? (
              <Volume2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <Accessibility className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <p className="text-xs font-extrabold">{passengerMeta.alertTitle}</p>
              <p className="text-xs font-semibold mt-1 leading-snug">{passengerMeta.alertDetail}</p>
            </div>
          </div>
        )}

        {/* Pickup & Destination Details */}
        <div
          className={`rounded-xl p-3 space-y-2 text-xs ${
            hc ? 'bg-[#111111] border border-white/40' : 'bg-[#F4F7F5]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold truncate">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              Recojo: {originLabel}
            </span>
            <span className="font-mono-tabular font-extrabold shrink-0">A 0.4 km (2 min)</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold truncate">
              <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
              Destino: {destinationLabel}
            </span>
            <span className="font-mono-tabular font-semibold shrink-0">{distanceKm} km</span>
          </div>
        </div>

        {rejectedFeedback && (
          <div className="flex items-center gap-2 text-xs font-bold text-[#DC2626]">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <span>Solicitud reasignada a otro mototaxi cercano...</span>
          </div>
        )}

        {/* Giant Accept & Reject Buttons */}
        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleReject}
            className={`col-span-1 min-h-[54px] px-3 py-3 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-1 transition-colors ${
              hc
                ? 'bg-black text-white border-2 border-white hover:border-[#FFD700]'
                : 'bg-white text-[#0B3B24] border-[#C9D8CE] hover:bg-[#FEE2E2] hover:text-[#991B1B]'
            }`}
          >
            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Rechazar</span>
          </button>

          <button
            type="button"
            onClick={onAcceptRequest}
            className={`col-span-2 min-h-[54px] px-4 py-3 rounded-2xl text-base font-extrabold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98] ${
              hc
                ? 'bg-[#FFD700] text-black border-2 border-white'
                : 'bg-[#157347] text-white hover:bg-[#0B3B24]'
            }`}
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>ACEPTAR</span>
          </button>
        </div>
      </section>
    </div>
  );
};
