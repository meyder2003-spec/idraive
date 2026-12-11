import React from 'react';
import { Award, CheckCircle2, Clock, ShieldCheck, TrendingUp, X } from 'lucide-react';
import { PilotKPIs } from '../types/app';

interface PilotKpisModalProps {
  isOpen: boolean;
  kpis: PilotKPIs;
  onClose: () => void;
}

export const PilotKpisModal: React.FC<PilotKpisModalProps> = ({
  isOpen,
  kpis,
  onClose,
}) => {
  if (!isOpen) return null;

  const hypotheses = [
    {
      code: 'H1 · Eficiencia IA',
      metric: `${kpis.avgTimeSavedMin.toFixed(1)} min`,
      target: 'Meta ≥ 4.0 min ahorrados',
      detail: 'Reducción promedio de tiempo frente a rutas congestionadas en Av. Sullana y Av. Sánchez Cerro.',
      passed: kpis.avgTimeSavedMin >= 4,
    },
    {
      code: 'H2 · Accesibilidad WCAG',
      metric: `${kpis.taskCompletionNoHelpPct}%`,
      target: 'Meta ≥ 85% sin asistencia',
      detail: 'Usuarios con baja visión, adultos mayores y movilidad reducida completan la reserva sin ayuda externa.',
      passed: kpis.taskCompletionNoHelpPct >= 85,
    },
    {
      code: 'H3 · Seguridad Percibida',
      metric: `${kpis.avgSafetyScore.toFixed(1)} / 5.0`,
      target: 'Meta ≥ 4.3 / 5.0',
      detail: 'Impacto de placa visible, conductor verificado, tarifa fija previa y botón SOS con seguimiento familiar.',
      passed: kpis.avgSafetyScore >= 4.3,
    },
    {
      code: 'H4 · Facilidad de Uso',
      metric: `${kpis.avgEaseOfUse.toFixed(1)} / 5.0`,
      target: 'Meta ≥ 4.2 / 5.0',
      detail: 'Evaluación del Modo Simple para conductores de 50+ años y dictado por voz en Piura.',
      passed: kpis.avgEaseOfUse >= 4.2,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pilot-kpi-title"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-white text-[#0B3B24] border border-[#D8E2DC] shadow-2xl overflow-hidden">
        <div className="bg-[#0B3B24] text-white px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#A3E635] text-[#0B3B24] flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 id="pilot-kpi-title" className="text-lg font-bold">
                KPIs del Piloto en Vivo — Piura
              </h2>
              <p className="text-xs text-[#D1FAE5]">
                Validación académica de hipótesis H1–H6 ({kpis.completedTrips} viajes · {kpis.totalReviews} encuestas)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de KPIs"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-[#F4F7F5] border border-[#D8E2DC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4A6B58] mb-1">
                <Clock className="h-3.5 w-3.5 text-[#157347]" />
                <span>Ahorro IA</span>
              </div>
              <p className="text-2xl font-extrabold font-mono-tabular text-[#0B3B24]">
                {kpis.avgTimeSavedMin.toFixed(1)}m
              </p>
            </div>

            <div className="rounded-2xl bg-[#F4F7F5] border border-[#D8E2DC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4A6B58] mb-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#157347]" />
                <span>Autonomía</span>
              </div>
              <p className="text-2xl font-extrabold font-mono-tabular text-[#0B3B24]">
                {kpis.taskCompletionNoHelpPct}%
              </p>
            </div>

            <div className="rounded-2xl bg-[#F4F7F5] border border-[#D8E2DC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4A6B58] mb-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#157347]" />
                <span>Seguridad</span>
              </div>
              <p className="text-2xl font-extrabold font-mono-tabular text-[#0B3B24]">
                {kpis.avgSafetyScore.toFixed(1)}/5
              </p>
            </div>

            <div className="rounded-2xl bg-[#F4F7F5] border border-[#D8E2DC] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4A6B58] mb-1">
                <Award className="h-3.5 w-3.5 text-[#157347]" />
                <span>Reuso</span>
              </div>
              <p className="text-2xl font-extrabold font-mono-tabular text-[#0B3B24]">
                {kpis.wouldUseAgainPct}%
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#0B3B24]">
              Matriz de Validación de Hipótesis (Actualización en Tiempo Real)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hypotheses.map((h) => (
                <div
                  key={h.code}
                  className="rounded-2xl border border-[#D8E2DC] p-4 bg-white flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-[#157347]">{h.code}</span>
                      <span className="text-xs font-semibold text-[#157347]">
                        {h.passed ? 'Validada' : 'En observación'}
                      </span>
                    </div>
                    <p className="text-xl font-extrabold font-mono-tabular text-[#0B3B24]">
                      {h.metric}
                    </p>
                    <p className="text-xs font-medium text-[#4A6B58] mt-0.5">{h.target}</p>
                  </div>
                  <p className="text-xs text-[#375142] leading-relaxed pt-2 border-t border-[#EBF1ED]">
                    {h.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 text-xs text-[#0B3B24] leading-relaxed">
            <strong>Nota para evaluación docente:</strong> Completa un viaje hasta la Pantalla 7 y envía la encuesta de satisfacción para observar cómo los KPIs del piloto se recalculan en vivo sin recargar la aplicación.
          </div>
        </div>
      </div>
    </div>
  );
};
