export type SpeechStatusCallback = (caption: string | null) => void;

let activeCaptionCb: SpeechStatusCallback | null = null;
let captionTimer: ReturnType<typeof setTimeout> | null = null;

export function registerSpeechCaptionListener(cb: SpeechStatusCallback | null): void {
  activeCaptionCb = cb;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (captionTimer) {
    clearTimeout(captionTimer);
    captionTimer = null;
  }
  activeCaptionCb?.(null);
}

export function speakText(text: string, enabled: boolean, force = false): void {
  if (!enabled && !force) return;
  if (!text.trim()) return;

  if (captionTimer) {
    clearTimeout(captionTimer);
  }
  activeCaptionCb?.(text);

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-PE';
      utterance.rate = 1.02;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const esVoice =
        voices.find((v) => v.lang.toLowerCase().includes('es-pe')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('es'));
      if (esVoice) {
        utterance.voice = esVoice;
      }

      utterance.onend = () => {
        captionTimer = setTimeout(() => {
          activeCaptionCb?.(null);
        }, 1200);
      };
      utterance.onerror = () => {
        captionTimer = setTimeout(() => {
          activeCaptionCb?.(null);
        }, 3500);
      };

      window.speechSynthesis.speak(utterance);
      // Fallback auto-clear in case browser suppresses speechSynthesis events
      captionTimer = setTimeout(() => {
        activeCaptionCb?.(null);
      }, Math.max(4000, text.length * 75));
    } catch {
      captionTimer = setTimeout(() => {
        activeCaptionCb?.(null);
      }, 4000);
    }
  } else {
    captionTimer = setTimeout(() => {
      activeCaptionCb?.(null);
    }, 4000);
  }
}

export function triggerHaptic(
  enabled: boolean,
  pattern: number | number[] = 35,
  onVisualPulse?: () => void
): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported environments
    }
  }
  onVisualPulse?.();
}

export interface SpeechRecognitionHandle {
  stop: () => void;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function supportsNativeSpeechRecognition(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startNativeSpeechRecognition(
  onTranscript: (text: string) => void,
  onErrorOrEnd: () => void
): SpeechRecognitionHandle | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  try {
    const recognition = new Ctor();
    recognition.lang = 'es-PE';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    let delivered = false;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        delivered = true;
        onTranscript(transcript);
      }
    };
    recognition.onerror = () => {
      if (!delivered) onErrorOrEnd();
    };
    recognition.onend = () => {
      if (!delivered) onErrorOrEnd();
    };
    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    return null;
  }
}
