import React, { useState } from 'react';
import { Award, CheckCircle2, Clock, ShieldCheck, Star } from 'lucide-react';
import { AccessibilitySettings, SurveySubmission } from '../../types/app';

interface Screen7SummaryProps {
  destinationLabel: string;
  fixedFareSoles: number;
  totalMinutes: number;
  savedMinutes: number;
  accessibility: AccessibilitySettings;
  onSubmitSurvey: (submission: SurveySubmission) => void;
}

export const Screen7Summary: React.FC<Screen7SummaryProps> = ({
  destinationLabel,
  fixedFareSoles,
  totalMinutes,
  savedMinutes,
  accessibility,
  onSubmitSurvey,
}) => {
  const hc = accessibility.highContrast;
  const [stars, setStars] = useState(5);
  const [safetyScore, setSafetyScore] = useState(5);
  const [easeOfUse, setEaseOfUse] = useState(5);
  const [wouldUseAgain, setWouldUseAgain] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSurvey({ stars, safetyScore, easeOfUse, wouldUseAgain });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Arrival Confirmation Banner */}
      <section
        aria-label="Confirmación de llegada"
        className={`rounded-2xl p-4 text-center space-y-1.5 ${
          hc ? 'bg-black border-2 border-[#FFD700] text-white' : 'bg-[#0B3B24] text-white'
        }`}
      >
        <div
          className={`mx-auto h-12 w-12 rounded-full flex items-center justify-center ${
            hc ? 'bg-[#FFD700] text-black' : 'bg-[#A3E635] text-[#0B3B24]'
          }`}
        >
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-extrabold">¡Llegaste a tu destino!</h1>
        <p className={`text-xs font-semibold ${hc ? 'text-[#FFD700]' : 'text-[#D1FAE5]'}`}>
          {destinationLabel} · Piura
        </p>
      </section>

      {/* Value Metrics Generated (RF06, RF10) */}
      <section aria-label="Métricas del viaje" className="grid grid-cols-3 gap-2">
        <div
          className={`rounded-2xl p-3 border text-center ${
            hc ? 'bg-[#0A0A0A] border-white text-white' : 'bg-white border-[#D2DFD7]'
          }`}
        >
          <Clock className="h-4 w-4 mx-auto mb-1 opacity-80" aria-hidden="true" />
          <p className="text-lg font-extrabold font-mono-tabular">{totalMinutes} min</p>
          <p className="text-[11px] opacity-80 font-semibold">Tiempo total</p>
        </div>

        <div
          className={`rounded-2xl p-3 border text-center ${
            hc
              ? 'bg-[#FFD700] border-white text-black'
              : 'bg-[#ECFDF5] border-[#157347] text-[#0B3B24]'
          }`}
        >
          <Award className="h-4 w-4 mx-auto mb-1" aria-hidden="true" />
          <p className="text-lg font-extrabold font-mono-tabular">{savedMinutes} min</p>
          <p className="text-[11px] font-bold">Ahorrado IA</p>
        </div>

        <div
          className={`rounded-2xl p-3 border text-center ${
            hc ? 'bg-[#0A0A0A] border-white text-white' : 'bg-white border-[#D2DFD7]'
          }`}
        >
          <ShieldCheck className="h-4 w-4 mx-auto mb-1 opacity-80" aria-hidden="true" />
          <p className="text-lg font-extrabold font-mono-tabular">
            S/ {fixedFareSoles.toFixed(2)}
          </p>
          <p className="text-[11px] opacity-80 font-semibold">Tarifa fija</p>
        </div>
      </section>

      {/* 5-Star Rating & Pilot Validation Survey (H1-H6) */}
      <section
        aria-label="Encuesta de validación del piloto"
        className={`rounded-2xl p-4 border space-y-3.5 ${
          hc ? 'bg-[#0A0A0A] border-2 border-[#FFD700] text-white' : 'bg-white border-[#D2DFD7]'
        }`}
      >
        <div>
          <p className="text-xs font-extrabold mb-2">Califica tu viaje con Carlos M.</p>
          <div
            className="flex items-center justify-between gap-1"
            role="group"
            aria-label="Calificación con estrellas"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setStars(value)}
                aria-label={`${value} estrellas`}
                aria-pressed={stars >= value}
                className={`min-h-[48px] flex-1 rounded-xl border flex items-center justify-center transition-colors ${
                  stars >= value
                    ? hc
                      ? 'bg-[#FFD700] text-black border-[#FFD700]'
                      : 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]'
                    : hc
                      ? 'bg-black text-white border-white/50'
                      : 'bg-[#F4F7F5] text-[#94A3B8] border-[#D8E2DC]'
                }`}
              >
                <Star
                  className={`h-6 w-6 ${stars >= value ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Perceived Safety 1-5 */}
        <div>
          <p className="text-xs font-bold mb-1.5">
            Sensación de seguridad en el viaje (1 = Baja, 5 = Muy segura)
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSafetyScore(n)}
                className={`min-h-[44px] rounded-xl font-mono-tabular text-sm font-extrabold border ${
                  safetyScore === n
                    ? hc
                      ? 'bg-[#FFD700] text-black border-white'
                      : 'bg-[#157347] text-white border-[#157347]'
                    : hc
                      ? 'bg-black text-white border-white/50'
                      : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Ease of Use 1-5 */}
        <div>
          <p className="text-xs font-bold mb-1.5">
            Facilidad de uso de la app (1 = Difícil, 5 = Muy fácil)
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setEaseOfUse(n)}
                className={`min-h-[44px] rounded-xl font-mono-tabular text-sm font-extrabold border ${
                  easeOfUse === n
                    ? hc
                      ? 'bg-[#FFD700] text-black border-white'
                      : 'bg-[#157347] text-white border-[#157347]'
                    : hc
                      ? 'bg-black text-white border-white/50'
                      : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Would use again */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs font-bold">¿Usarías la ruta con IA otra vez?</span>
          <div className="flex items-center gap-1.5">
            {[
              { val: true, label: 'Sí' },
              { val: false, label: 'No' },
            ].map((opt) => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => setWouldUseAgain(opt.val)}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-extrabold border ${
                  wouldUseAgain === opt.val
                    ? hc
                      ? 'bg-[#FFD700] text-black border-white'
                      : 'bg-[#0B3B24] text-white border-[#0B3B24]'
                    : hc
                      ? 'bg-black text-white border-white/50'
                      : 'bg-[#F4F7F5] text-[#0B3B24] border-[#D8E2DC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <button
        type="submit"
        className={`w-full min-h-[54px] px-5 py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-transform active:scale-[0.99] ${
          hc
            ? 'bg-[#FFD700] text-black border-2 border-white'
            : 'bg-[#A3E635] text-[#0B3B24] border-2 border-[#157347] hover:bg-[#95dc25]'
        }`}
      >
        <span>Enviar evaluación y volver al inicio</span>
      </button>
    </form>
  );
};
