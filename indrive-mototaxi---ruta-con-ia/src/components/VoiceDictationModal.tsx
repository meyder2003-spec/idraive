import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import {
  SpeechRecognitionHandle,
  startNativeSpeechRecognition,
  supportsNativeSpeechRecognition,
} from '../utils/accessibility';

interface VoiceDictationModalProps {
  isOpen: boolean;
  title: string;
  suggestions: string[];
  highContrast: boolean;
  onResult: (transcript: string) => void;
  onClose: () => void;
}

export const VoiceDictationModal: React.FC<VoiceDictationModalProps> = ({
  isOpen,
  title,
  suggestions,
  highContrast,
  onResult,
  onClose,
}) => {
  const [listening, setListening] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Escuchando comando en español (es-PE)...');
  const recognitionRef = useRef<SpeechRecognitionHandle | null>(null);

  useEffect(() => {
    if (!isOpen) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const hasNative = supportsNativeSpeechRecognition();
    if (hasNative) {
      setListening(true);
      setStatusMessage('Habla ahora cerca del micrófono o elige una frase de prueba:');
      recognitionRef.current = startNativeSpeechRecognition(
        (transcript) => {
          setListening(false);
          onResult(transcript);
          onClose();
        },
        () => {
          setListening(false);
          setStatusMessage('Micrófono no disponible o sin audio. Usa una frase simulada:');
        }
      );
    } else {
      setListening(false);
      setStatusMessage('Modo simulado activo (sin micrófono detectado). Toca una frase:');
    }

    return () => {
      recognitionRef.current?.stop();
    };
  }, [isOpen, onResult, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
    >
      <div
        className={`w-full max-w-sm rounded-3xl p-5 shadow-2xl ${
          highContrast
            ? 'bg-black text-white border-2 border-[#FFD700]'
            : 'bg-white text-[#0B3B24] border border-[#D8E2DC]'
        }`}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-full ${
                highContrast ? 'bg-[#FFD700] text-black' : 'bg-[#157347] text-white'
              }`}
            >
              {listening ? <Mic className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </div>
            <div>
              <h2 id="voice-modal-title" className="text-base font-bold leading-tight">
                {title}
              </h2>
              <p className={`text-xs ${highContrast ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
                Web Speech API · Español Perú
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar dictado por voz"
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors ${
              highContrast
                ? 'border-white text-white hover:bg-white hover:text-black'
                : 'border-[#D8E2DC] text-[#0B3B24] hover:bg-[#F4F7F5]'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className={`rounded-2xl p-3.5 mb-4 text-sm flex items-center gap-3 ${
            highContrast
              ? 'bg-[#111111] border border-white text-white'
              : 'bg-[#F4F7F5] text-[#0B3B24]'
          }`}
        >
          {listening ? (
            <Mic className={`h-5 w-5 shrink-0 ${highContrast ? 'text-[#FFD700]' : 'text-[#157347]'}`} />
          ) : (
            <MicOff className="h-5 w-5 shrink-0 opacity-75" />
          )}
          <span>{statusMessage}</span>
        </div>

        <div className="space-y-2">
          <p className={`text-xs font-semibold ${highContrast ? 'text-[#FFD700]' : 'text-[#4A6B58]'}`}>
            Frases rápidas de dictado por voz:
          </p>
          {suggestions.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => {
                onResult(phrase);
                onClose();
              }}
              className={`w-full min-h-[48px] text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-between gap-2 ${
                highContrast
                  ? 'bg-[#111111] border border-[#FFD700] text-white hover:bg-[#FFD700] hover:text-black'
                  : 'bg-[#F4F7F5] border border-[#D8E2DC] text-[#0B3B24] hover:bg-[#A3E635] hover:border-[#157347]'
              }`}
            >
              <span>"{phrase}"</span>
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
