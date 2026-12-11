import React from 'react';
import {
  BarChart3,
  Contrast,
  Eye,
  Smartphone,
  Type,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { SCREEN_METADATA, USER_PROFILES } from '../data/piuraData';
import { AccessibilitySettings, PilotKPIs, ProfileId, ScreenId } from '../types/app';

interface EvaluatorPanelProps {
  activeProfile: ProfileId;
  activeScreen: ScreenId;
  accessibility: AccessibilitySettings;
  kpis: PilotKPIs;
  onSelectProfile: (profileId: ProfileId) => void;
  onSelectScreen: (screen: ScreenId) => void;
  onToggleSetting: (key: 'highContrast' | 'largeText' | 'voiceGuide') => void;
  onOpenKpisModal: () => void;
  onTestVoice: () => void;
}

export const EvaluatorPanel: React.FC<EvaluatorPanelProps> = ({
  activeProfile,
  activeScreen,
  accessibility,
  kpis,
  onSelectProfile,
  onSelectScreen,
  onToggleSetting,
  onOpenKpisModal,
  onTestVoice,
}) => {
  const profiles = Object.values(USER_PROFILES);

  return (
    <aside
      aria-label="Panel de Validación y Accesibilidad"
      className="w-full rounded-3xl bg-white border border-[#D2DFD7] p-5 shadow-sm space-y-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EBF1ED]">
        <div>
          <h2 className="text-base font-bold text-[#0B3B24]">
            Validación de Flujo y Accesibilidad
          </h2>
          <p className="text-xs text-[#4A6B58] mt-0.5">
            Configuración en vivo · Piura, Perú
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenKpisModal}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0B3B24] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#157347] transition-colors whitespace-nowrap shrink-0"
        >
          <BarChart3 className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
          <span>KPIs Piloto</span>
        </button>
      </div>

      {/* 1. Perfiles de prueba */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <UserCheck className="h-4 w-4 text-[#157347]" aria-hidden="true" />
          <h3 className="text-xs font-bold text-[#0B3B24]">
            1. Cambiar perfil de prueba (Personas)
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {profiles.map((p) => {
            const isSelected = activeProfile === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProfile(p.id)}
                className={`min-h-[54px] text-left px-3.5 py-2.5 rounded-2xl border transition-all ${
                  isSelected
                    ? 'bg-[#0B3B24] text-white border-[#0B3B24] shadow-sm'
                    : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC] hover:border-[#157347]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{p.name}</span>
                  <span
                    className={`text-[11px] font-medium ${
                      isSelected ? 'text-[#A3E635]' : 'text-[#4A6B58]'
                    }`}
                  >
                    P{p.defaultScreen}
                  </span>
                </div>
                <p
                  className={`text-[11px] mt-0.5 leading-snug ${
                    isSelected ? 'text-[#D1FAE5]' : 'text-[#4A6B58]'
                  }`}
                >
                  {p.shortRole}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Accesibilidad WCAG 2.1 AA global */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#157347]" aria-hidden="true" />
            <h3 className="text-xs font-bold text-[#0B3B24]">
              2. Accesibilidad global (WCAG 2.1 AA)
            </h3>
          </div>
          <button
            type="button"
            onClick={onTestVoice}
            className="text-xs font-semibold text-[#157347] hover:underline whitespace-nowrap"
          >
            Probar voz
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            aria-pressed={accessibility.highContrast}
            onClick={() => onToggleSetting('highContrast')}
            className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors ${
              accessibility.highContrast
                ? 'bg-black text-[#FFD700] border-black'
                : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC] hover:border-[#157347]'
            }`}
          >
            <Contrast className="h-4 w-4" aria-hidden="true" />
            <span>Alto Contraste</span>
          </button>

          <button
            type="button"
            aria-pressed={accessibility.largeText}
            onClick={() => onToggleSetting('largeText')}
            className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors ${
              accessibility.largeText
                ? 'bg-[#157347] text-white border-[#157347]'
                : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC] hover:border-[#157347]'
            }`}
          >
            <Type className="h-4 w-4" aria-hidden="true" />
            <span>Texto +25%</span>
          </button>

          <button
            type="button"
            aria-pressed={accessibility.voiceGuide}
            onClick={() => onToggleSetting('voiceGuide')}
            className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors ${
              accessibility.voiceGuide
                ? 'bg-[#A3E635] text-[#0B3B24] border-[#157347]'
                : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC] hover:border-[#157347]'
            }`}
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Guía Voz</span>
          </button>
        </div>
      </div>

      {/* 3. Navegación rápida por las 8 pantallas y RF01-RF14 */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <Smartphone className="h-4 w-4 text-[#157347]" aria-hidden="true" />
          <h3 className="text-xs font-bold text-[#0B3B24]">
            3. Flujo de 8 pantallas (RF01 – RF14)
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {SCREEN_METADATA.map((s) => {
            const isCurrent = activeScreen === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectScreen(s.id as ScreenId)}
                className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-left transition-colors ${
                  isCurrent
                    ? 'bg-[#ECFDF5] border-[#157347] text-[#0B3B24]'
                    : 'bg-white border-[#E2EBE5] text-[#375142] hover:bg-[#F4F7F5]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold truncate">
                    {s.id}. {s.title}
                  </span>
                </div>
                <span className="block text-[10px] font-mono-tabular text-[#4A6B58] truncate">
                  {s.rfs}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Resumen vivo de KPIs */}
      <div className="rounded-2xl bg-[#F4F7F5] border border-[#D8E2DC] p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-bold text-[#0B3B24]">Métricas piloto en vivo</span>
          <button
            type="button"
            onClick={onOpenKpisModal}
            className="text-xs font-bold text-[#157347] hover:underline"
          >
            Ver detalle
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-white p-2 border border-[#E2EBE5]">
            <p className="text-sm font-extrabold font-mono-tabular text-[#157347]">
              {kpis.avgTimeSavedMin.toFixed(1)}m
            </p>
            <p className="text-[10px] text-[#4A6B58] font-medium">Ahorro prom.</p>
          </div>
          <div className="rounded-xl bg-white p-2 border border-[#E2EBE5]">
            <p className="text-sm font-extrabold font-mono-tabular text-[#0B3B24]">
              {kpis.taskCompletionNoHelpPct}%
            </p>
            <p className="text-[10px] text-[#4A6B58] font-medium">Sin ayuda</p>
          </div>
          <div className="rounded-xl bg-white p-2 border border-[#E2EBE5]">
            <p className="text-sm font-extrabold font-mono-tabular text-[#0B3B24]">
              {kpis.avgSafetyScore.toFixed(1)}/5
            </p>
            <p className="text-[10px] text-[#4A6B58] font-medium">Seguridad</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
