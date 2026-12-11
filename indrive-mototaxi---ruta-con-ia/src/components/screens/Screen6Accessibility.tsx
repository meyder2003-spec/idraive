import React from 'react';
import {
  Accessibility,
  ArrowRight,
  Contrast,
  Mic,
  ShieldCheck,
  Type,
  Vibrate,
  Volume2,
} from 'lucide-react';
import { AccessibilitySettings } from '../../types/app';

interface Screen6AccessibilityProps {
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onOpenVoiceNoteDictation: () => void;
  onRequestAssistedRide: () => void;
  onPreviewDriverAlert: () => void;
}

export const Screen6Accessibility: React.FC<Screen6AccessibilityProps> = ({
  accessibility,
  onUpdateAccessibility,
  onOpenVoiceNoteDictation,
  onRequestAssistedRide,
  onPreviewDriverAlert,
}) => {
  const hc = accessibility.highContrast;

  const sensoryToggles: Array<{
    key: keyof Pick<
      AccessibilitySettings,
      'voiceGuide' | 'highContrast' | 'largeText' | 'hapticAlerts'
    >;
    label: string;
    detail: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'voiceGuide',
      label: 'Guía por voz automática',
      detail: 'Lee tarifa, placa del vehículo y desvíos en español',
      icon: <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />,
    },
    {
      key: 'highContrast',
      label: 'Alto contraste',
      detail: 'Fondo negro puro (#000) y acento amarillo (#FFD700)',
      icon: <Contrast className="h-5 w-5 shrink-0" aria-hidden="true" />,
    },
    {
      key: 'largeText',
      label: 'Texto grande (+25%)',
      detail: 'Aumenta la escala tipográfica para lectura cómoda',
      icon: <Type className="h-5 w-5 shrink-0" aria-hidden="true" />,
    },
    {
      key: 'hapticAlerts',
      label: 'Vibración en alertas',
      detail: 'Pulso háptico y visual en recálculos y llegadas',
      icon: <Vibrate className="h-5 w-5 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-extrabold leading-tight">
          Accesibilidad y Asistencia Inclusiva
        </h1>
        <p className={`text-xs mt-0.5 ${hc ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
          Personaliza tu viaje según tus necesidades sensoriales o motrices
        </p>
      </div>

      {/* Sensory Preferences (RF09 - Rosa) */}
      <section
        aria-label="Preferencias sensoriales"
        className={`rounded-2xl p-4 border space-y-2.5 ${
          hc ? 'bg-[#0A0A0A] border-2 border-white text-white' : 'bg-white border-[#D2DFD7]'
        }`}
      >
        <h2 className={`text-xs font-extrabold ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}>
          Preferencias sensoriales (Baja visión / Audición)
        </h2>

        <div className="space-y-2">
          {sensoryToggles.map((item) => {
            const active = accessibility[item.key];
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => onUpdateAccessibility({ [item.key]: !active })}
                className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors ${
                  active
                    ? hc
                      ? 'bg-[#FFD700] text-black border-white'
                      : 'bg-[#ECFDF5] text-[#0B3B24] border-[#157347]'
                    : hc
                      ? 'bg-black text-white border-white/60'
                      : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.icon}
                  <div className="min-w-0">
                    <span className="block text-xs font-extrabold">{item.label}</span>
                    <span className="block text-[11px] opacity-85 leading-snug">
                      {item.detail}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold shrink-0 ${
                    active
                      ? hc
                        ? 'bg-black text-[#FFD700]'
                        : 'bg-[#157347] text-white'
                      : hc
                        ? 'bg-[#222222] text-white'
                        : 'bg-white text-[#4A6B58] border border-[#CBD5E1]'
                  }`}
                >
                  {active ? 'SÍ' : 'NO'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Boarding Assistance (RF14 - Marco) */}
      <section
        aria-label="Asistencia al abordar"
        className={`rounded-2xl p-4 border space-y-3 ${
          hc ? 'bg-[#0A0A0A] border-2 border-[#FFD700] text-white' : 'bg-white border-[#D2DFD7]'
        }`}
      >
        <div className="flex items-center gap-2">
          <Accessibility
            className={`h-4 w-4 ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}
            aria-hidden="true"
          />
          <h2 className={`text-xs font-extrabold ${hc ? 'text-[#FFD700]' : 'text-[#157347]'}`}>
            Asistencia al abordar (Movilidad reducida)
          </h2>
        </div>

        <label
          className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center gap-3 cursor-pointer ${
            accessibility.needsBoardingHelp
              ? hc
                ? 'bg-[#111111] border-[#FFD700]'
                : 'bg-[#ECFDF5] border-[#157347]'
              : hc
                ? 'bg-black border-white/60'
                : 'bg-[#F4F7F5] border-[#D8E2DC]'
          }`}
        >
          <input
            type="checkbox"
            checked={accessibility.needsBoardingHelp}
            onChange={(e) => onUpdateAccessibility({ needsBoardingHelp: e.target.checked })}
            className="h-5 w-5 accent-[#157347] shrink-0"
          />
          <span className="text-xs font-bold">Necesito ayuda para subir</span>
        </label>

        <label
          className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center gap-3 cursor-pointer ${
            accessibility.hasFoldableWheelchair
              ? hc
                ? 'bg-[#111111] border-[#FFD700]'
                : 'bg-[#ECFDF5] border-[#157347]'
              : hc
                ? 'bg-black border-white/60'
                : 'bg-[#F4F7F5] border-[#D8E2DC]'
          }`}
        >
          <input
            type="checkbox"
            checked={accessibility.hasFoldableWheelchair}
            onChange={(e) => onUpdateAccessibility({ hasFoldableWheelchair: e.target.checked })}
            className="h-5 w-5 accent-[#157347] shrink-0"
          />
          <span className="text-xs font-bold">Llevo silla de ruedas plegable</span>
        </label>

        <div>
          <label htmlFor="driver-note-input" className="block text-xs font-bold mb-1.5">
            Nota para el conductor
          </label>
          <div className="flex items-stretch gap-2">
            <input
              id="driver-note-input"
              type="text"
              value={accessibility.driverNote}
              onChange={(e) => onUpdateAccessibility({ driverNote: e.target.value })}
              placeholder="Ej. Espere en la puerta por favor"
              className={`flex-1 min-h-[48px] px-3.5 rounded-xl border text-xs font-semibold ${
                hc
                  ? 'bg-black text-white border-[#FFD700] placeholder:text-neutral-400'
                  : 'bg-[#F4F7F5] text-[#0B3B24] border-[#C9D8CE]'
              }`}
            />
            <button
              type="button"
              onClick={onOpenVoiceNoteDictation}
              aria-label="Dictar nota para el conductor por voz"
              className={`min-h-[48px] min-w-[48px] px-3 rounded-xl flex items-center justify-center shrink-0 ${
                hc ? 'bg-[#FFD700] text-black' : 'bg-[#157347] text-white'
              }`}
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Reassurance Notice */}
      <div
        className={`rounded-2xl p-3.5 border flex items-start gap-2.5 text-xs font-semibold ${
          hc
            ? 'bg-[#111111] border-[#FFD700] text-[#FFD700]'
            : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#0B3B24]'
        }`}
      >
        <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          El conductor verá tu solicitud de asistencia antes de aceptar el viaje.
        </span>
      </div>

      {/* Primary Action */}
      <button
        type="button"
        onClick={onRequestAssistedRide}
        className={`w-full min-h-[54px] px-5 py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-transform active:scale-[0.99] ${
          hc
            ? 'bg-[#FFD700] text-black border-2 border-white'
            : 'bg-[#157347] text-white hover:bg-[#0B3B24]'
        }`}
      >
        <span>Solicitar mototaxi asistido</span>
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onPreviewDriverAlert}
        className={`w-full min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold ${
          hc
            ? 'bg-black text-white border-white'
            : 'bg-white text-[#157347] border-[#C9D8CE] hover:bg-[#F4F7F5]'
        }`}
      >
        Ver cómo lo recibe el conductor (Pantalla 8)
      </button>
    </div>
  );
};
