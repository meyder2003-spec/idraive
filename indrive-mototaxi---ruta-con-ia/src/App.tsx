import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Accessibility,
  ArrowLeft,
  BarChart3,
  Check,
  ChevronDown,
  Contrast,
  Home,
  Map as MapIcon,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EvaluatorPanel } from './components/EvaluatorPanel';
import { PilotKpisModal } from './components/PilotKpisModal';
import { VoiceDictationModal } from './components/VoiceDictationModal';
import { Screen1Home } from './components/screens/Screen1Home';
import { Screen2RouteConfirm } from './components/screens/Screen2RouteConfirm';
import { Screen3LiveTrip } from './components/screens/Screen3LiveTrip';
import { Screen4SimpleMode } from './components/screens/Screen4SimpleMode';
import { Screen5SafetySOS } from './components/screens/Screen5SafetySOS';
import { Screen6Accessibility } from './components/screens/Screen6Accessibility';
import { Screen7Summary } from './components/screens/Screen7Summary';
import { Screen8DriverRequest } from './components/screens/Screen8DriverRequest';
import {
  INITIAL_PILOT_KPIS,
  PIURA_DESTINATIONS,
  PLAZA_DE_ARMAS_COORDS,
  SCREEN_METADATA,
  USER_PROFILES,
  VERIFIED_DRIVER,
} from './data/piuraData';
import {
  AccessibilitySettings,
  ComputedRouteBundle,
  GpsOriginStatus,
  LatLngPoint,
  NominatimSuggestion,
  PilotKPIs,
  PiuraDestination,
  ProfileId,
  ScreenId,
  SurveySubmission,
} from './types/app';
import {
  registerSpeechCaptionListener,
  speakText,
  stopSpeaking,
  triggerHaptic,
} from './utils/accessibility';
import {
  fetchPiuraRoutes,
  loadOfflineRouteCache,
  requestPiuraGeolocation,
  reverseGeocodePiura,
  searchPiuraPlaces,
} from './utils/piuraRouting';

export default function App() {
  const [activeProfile, setActiveProfile] = useState<ProfileId>(ProfileId.CAMILA);
  const [activeScreen, setActiveScreen] = useState<ScreenId>(ScreenId.HOME);
  const [screenHistory, setScreenHistory] = useState<ScreenId[]>([]);

  // Real Piura GPS & Map Coordinates
  const [originCoords, setOriginCoords] = useState<LatLngPoint>(PLAZA_DE_ARMAS_COORDS);
  const [originLabel, setOriginLabel] = useState<string>('Plaza de Armas de Piura (Centro)');
  const [gpsStatus, setGpsStatus] = useState<GpsOriginStatus>('locating');

  const [destinationCoords, setDestinationCoords] = useState<LatLngPoint>({
    lat: PIURA_DESTINATIONS[0].lat,
    lng: PIURA_DESTINATIONS[0].lng,
  });
  const [destinationText, setDestinationText] = useState<string>(PIURA_DESTINATIONS[0].name);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(PIURA_DESTINATIONS[0].id);

  // Real OSRM Route Bundle & Offline Cache
  const [routeBundle, setRouteBundle] = useState<ComputedRouteBundle | null>(() =>
    loadOfflineRouteCache()
  );
  const [routeLoading, setRouteLoading] = useState<boolean>(false);

  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(
    USER_PROFILES[ProfileId.CAMILA].accessibilityDefaults
  );

  // Live Trip & Safety State
  const [congestionTriggered, setCongestionTriggered] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [shareLive, setShareLive] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [lastTripMetrics, setLastTripMetrics] = useState({ total: 9, saved: 6 });

  // Driver Stats (Screen 8)
  const [driverStats, setDriverStats] = useState({
    trips: 8,
    earnings: 41.0,
    savedMinutes: 38,
  });

  // Live Pilot KPIs (H1-H6)
  const [kpis, setKpis] = useState<PilotKPIs>(INITIAL_PILOT_KPIS);

  // UI Overlays & Feedback
  const [voiceModalMode, setVoiceModalMode] = useState<
    'destination' | 'driverNote' | 'simple' | null
  >(null);
  const [kpisModalOpen, setKpisModalOpen] = useState(false);
  const [mobileEvaluatorOpen, setMobileEvaluatorOpen] = useState(false);
  const [profilesMenuOpen, setProfilesMenuOpen] = useState(false);
  const profilesMenuRef = useRef<HTMLDivElement | null>(null);
  const [speechCaption, setSpeechCaption] = useState<string | null>(null);
  const [hapticPulse, setHapticPulse] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profilesMenuRef.current && !profilesMenuRef.current.contains(event.target as Node)) {
        setProfilesMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Request browser Geolocation on startup (Screen 1)
  const detectUserLocation = useCallback(async () => {
    setGpsStatus('locating');
    const result = await requestPiuraGeolocation();
    setOriginCoords(result.coords);
    setOriginLabel(result.label);
    setGpsStatus(result.status);
  }, []);

  useEffect(() => {
    detectUserLocation();
  }, [detectUserLocation]);

  // Recalculate real OSRM routes whenever origin or destination coordinates change
  const recomputeRoutes = useCallback(
    async (
      orig: LatLngPoint,
      origLbl: string,
      dest: LatLngPoint,
      destLbl: string,
      isOffline: boolean
    ) => {
      setRouteLoading(true);
      const bundle = await fetchPiuraRoutes(orig, origLbl, dest, destLbl, isOffline);
      setRouteBundle(bundle);
      setRouteLoading(false);
      return bundle;
    },
    []
  );

  useEffect(() => {
    recomputeRoutes(
      originCoords,
      originLabel,
      destinationCoords,
      destinationText || 'Destino en Piura',
      offlineMode
    );
  }, [originCoords, destinationCoords, offlineMode, recomputeRoutes, originLabel, destinationText]);

  useEffect(() => {
    registerSpeechCaptionListener((caption) => setSpeechCaption(caption));
    return () => {
      registerSpeechCaptionListener(null);
      stopSpeaking();
    };
  }, []);

  const fireHaptic = useCallback(
    (pattern: number | number[] = 35) => {
      triggerHaptic(accessibility.hapticAlerts, pattern, () => {
        setHapticPulse(false);
        requestAnimationFrame(() => setHapticPulse(true));
        setTimeout(() => setHapticPulse(false), 400);
      });
    },
    [accessibility.hapticAlerts]
  );

  const navigateTo = useCallback(
    (next: ScreenId) => {
      setScreenHistory((prev) => [...prev.slice(-8), activeScreen]);
      setActiveScreen(next);
      fireHaptic(25);
    },
    [activeScreen, fireHaptic]
  );

  const goBack = useCallback(() => {
    setScreenHistory((prev) => {
      if (prev.length === 0) {
        setActiveScreen(ScreenId.HOME);
        return [];
      }
      const copy = [...prev];
      const previous = copy.pop() ?? ScreenId.HOME;
      setActiveScreen(previous);
      return copy;
    });
    fireHaptic(20);
  }, [fireHaptic]);

  const currentFixedFare = routeBundle?.fixedFareSoles ?? 4.0;
  const currentDistanceKm = routeBundle?.routeA.distanceKm ?? 2.8;
  const currentDestinationLabel = destinationText.trim() || 'Destino en Piura';

  // Announce key screens automatically when Voice Guide is enabled (RF09)
  useEffect(() => {
    if (!accessibility.voiceGuide) return;

    if (activeScreen === ScreenId.ROUTE_CONFIRM) {
      speakText(
        `Ruta óptima hacia ${currentDestinationLabel}. Tarifa fija ${currentFixedFare.toFixed(
          2
        )} soles. Conductor verificado ${VERIFIED_DRIVER.name}, placa ${VERIFIED_DRIVER.plate}.`,
        true
      );
    } else if (activeScreen === ScreenId.SUMMARY) {
      speakText(
        `¡Llegaste a tu destino! Tiempo total ${lastTripMetrics.total} minutos. Ahorraste ${lastTripMetrics.saved} minutos con la ruta por inteligencia artificial. Tarifa pagada ${currentFixedFare.toFixed(
          2
        )} soles.`,
        true
      );
    }
  }, [
    activeScreen,
    accessibility.voiceGuide,
    currentDestinationLabel,
    currentFixedFare,
    lastTripMetrics.saved,
    lastTripMetrics.total,
  ]);

  const handleSelectProfile = (profileId: ProfileId) => {
    const profile = USER_PROFILES[profileId];
    setActiveProfile(profileId);
    setAccessibility(profile.accessibilityDefaults);
    setCongestionTriggered(false);
    setSosActive(false);
    setActiveScreen(profile.defaultScreen);
    setScreenHistory([]);
    setMobileEvaluatorOpen(false);

    if (profile.accessibilityDefaults.voiceGuide) {
      speakText(
        `Perfil activo: ${profile.name}, ${profile.shortRole}. Guía por voz activada.`,
        true
      );
    } else {
      stopSpeaking();
    }
    fireHaptic(40);
  };

  const handleToggleGlobalSetting = (key: 'highContrast' | 'largeText' | 'voiceGuide') => {
    setAccessibility((prev) => {
      const nextVal = !prev[key];
      if (key === 'voiceGuide') {
        if (nextVal) {
          speakText('Guía por voz automática activada.', true);
        } else {
          stopSpeaking();
        }
      }
      return { ...prev, [key]: nextVal };
    });
    fireHaptic(25);
  };

  const handleOriginDragEnd = async (lat: number, lng: number) => {
    setOriginCoords({ lat, lng });
    setGpsStatus('manual');
    fireHaptic(25);
    const street = await reverseGeocodePiura(lat, lng);
    setOriginLabel(street);
  };

  const handleMapPickDestination = async (lat: number, lng: number) => {
    setDestinationCoords({ lat, lng });
    setSelectedPresetId(null);
    setDestinationText(`Punto seleccionado (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    fireHaptic(25);
    if (!offlineMode) {
      const street = await reverseGeocodePiura(lat, lng);
      setDestinationText(street);
      speakText(`Destino fijado en el mapa: ${street}`, accessibility.voiceGuide);
    }
  };

  const handleSelectNominatimDestination = (suggestion: NominatimSuggestion) => {
    setDestinationCoords({ lat: suggestion.lat, lng: suggestion.lng });
    setDestinationText(suggestion.title);
    setSelectedPresetId(null);
    fireHaptic(25);
    speakText(`Destino seleccionado: ${suggestion.title}.`, accessibility.voiceGuide);
  };

  const handleSelectPresetDestination = (dest: PiuraDestination) => {
    setDestinationCoords({ lat: dest.lat, lng: dest.lng });
    setDestinationText(dest.name);
    setSelectedPresetId(dest.id);
    fireHaptic(25);
    speakText(
      `Destino seleccionado: ${dest.name}, tarifa aproximada ${dest.fixedFareSoles} soles.`,
      accessibility.voiceGuide
    );
  };

  const handleVoiceResult = async (transcript: string) => {
    const clean = transcript.trim();
    const lower = clean.toLowerCase();

    if (voiceModalMode === 'destination') {
      setDestinationText(clean);
      const presetMatch = PIURA_DESTINATIONS.find(
        (d) =>
          (lower.includes('utp') && d.id === 'utp-piura') ||
          (lower.includes('mercado') && d.id === 'mercado-central') ||
          (lower.includes('grau') && d.id === 'ovalo-grau') ||
          (lower.includes('hospital') && d.id === 'hospital-cayetano')
      );
      if (presetMatch) {
        handleSelectPresetDestination(presetMatch);
      } else if (!offlineMode) {
        try {
          const results = await searchPiuraPlaces(clean);
          if (results.length > 0) {
            handleSelectNominatimDestination(results[0]);
          }
        } catch {
          // Keep text as entered
        }
      }
      speakText(
        `Destino reconocido: ${clean}. Calculando ruta real en Piura.`,
        accessibility.voiceGuide,
        true
      );
      fireHaptic(40);
    } else if (voiceModalMode === 'driverNote') {
      setAccessibility((prev) => ({ ...prev, driverNote: clean }));
      speakText(`Nota guardada para el conductor: ${clean}`, accessibility.voiceGuide, true);
      fireHaptic(35);
    } else if (voiceModalMode === 'simple') {
      if (lower.includes('tráfico') || lower.includes('trafico') || lower.includes('congestión')) {
        speakText('Alerta de tráfico registrada en Avenida Sullana. Gracias Don Pedro.', true);
      } else if (lower.includes('solicitud') || lower.includes('viaje')) {
        navigateTo(ScreenId.DRIVER_REQUEST);
        speakText('Abriendo solicitud de viaje entrante.', true);
      } else {
        speakText(
          `Comando recibido: ${clean}. Iniciando guía hacia ${currentDestinationLabel}.`,
          true
        );
      }
      fireHaptic(45);
    }
  };

  const handleTriggerCongestion = useCallback(() => {
    setCongestionTriggered(true);
    fireHaptic([140, 70, 140]);
    speakText(
      'Congestión adelante detectada. Desviando por ruta alterna en Piura. Ahorras 6 minutos.',
      accessibility.voiceGuide || accessibility.hapticAlerts,
      true
    );
  }, [accessibility.hapticAlerts, accessibility.voiceGuide, fireHaptic]);

  const handleFinishTrip = useCallback(
    (totalMinutes: number, savedMinutes: number) => {
      setLastTripMetrics({ total: totalMinutes, saved: savedMinutes });
      setActiveScreen(ScreenId.SUMMARY);
      fireHaptic([60, 40, 80]);
    },
    [fireHaptic]
  );

  const handleSubmitSurvey = (submission: SurveySubmission) => {
    setKpis((prev) => {
      const nextCount = prev.totalReviews + 1;
      const newAvgSafety =
        (prev.avgSafetyScore * prev.totalReviews + submission.safetyScore) / nextCount;
      const newAvgEase = (prev.avgEaseOfUse * prev.totalReviews + submission.easeOfUse) / nextCount;
      const newAvgSaved =
        (prev.avgTimeSavedMin * prev.completedTrips + lastTripMetrics.saved) /
        (prev.completedTrips + 1);
      const currentYesCount = Math.round((prev.wouldUseAgainPct / 100) * prev.totalReviews);
      const nextWouldUsePct = Math.round(
        ((currentYesCount + (submission.wouldUseAgain ? 1 : 0)) / nextCount) * 100
      );

      return {
        completedTrips: prev.completedTrips + 1,
        avgTimeSavedMin: Number(newAvgSaved.toFixed(1)),
        taskCompletionNoHelpPct: prev.taskCompletionNoHelpPct,
        avgSafetyScore: Number(newAvgSafety.toFixed(1)),
        avgEaseOfUse: Number(newAvgEase.toFixed(1)),
        wouldUseAgainPct: nextWouldUsePct,
        totalReviews: nextCount,
      };
    });

    speakText('¡Gracias por tu evaluación! Métricas del piloto actualizadas.', accessibility.voiceGuide);
    setCongestionTriggered(false);
    setSosActive(false);
    setActiveScreen(ScreenId.HOME);
    setScreenHistory([]);
    fireHaptic(35);
  };

  const currentScreenMeta = useMemo(
    () => SCREEN_METADATA.find((s) => s.id === activeScreen) ?? SCREEN_METADATA[0],
    [activeScreen]
  );

  const hc = accessibility.highContrast;

  return (
    <div className="min-h-screen flex flex-col bg-[#EBF1ED] text-[#0B3B24]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#0B3B24] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-[#A3E635] text-[#0B3B24] flex items-center justify-center font-extrabold text-sm">
              IM
            </div>
            <span className="text-sm sm:text-base font-extrabold tracking-tight whitespace-nowrap">
              InDrive Mototaxi · Ruta Inteligente Piura
            </span>
          </div>

          {/* Right Corner Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleToggleGlobalSetting('highContrast')}
              aria-pressed={accessibility.highContrast}
              aria-label="Alternar modo alto contraste"
              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                accessibility.highContrast
                  ? 'bg-[#FFD700] text-black'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Contrast className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Contraste</span>
            </button>

            <button
              type="button"
              onClick={() => setKpisModalOpen(true)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#157347] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#198754] transition-colors whitespace-nowrap"
            >
              <BarChart3 className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
              <span className="hidden sm:inline">KPIs Piloto</span>
            </button>

            {/* Discreet Test Profiles Dropdown in Top-Right Corner */}
            <div className="relative" ref={profilesMenuRef}>
              <button
                type="button"
                onClick={() => setProfilesMenuOpen((prev) => !prev)}
                aria-expanded={profilesMenuOpen}
                aria-haspopup="menu"
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white/10 text-white border border-white/15 text-xs font-bold flex items-center gap-1.5 hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <UserCheck className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
                <span>Perfiles de prueba</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    profilesMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {profilesMenuOpen && (
                <div
                  role="menu"
                  aria-label="Perfiles de prueba"
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-white text-[#0B3B24] border border-[#D2DFD7] shadow-xl p-1.5 z-50"
                >
                  {Object.values(USER_PROFILES).map((p) => {
                    const selected = activeProfile === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          handleSelectProfile(p.id);
                          setProfilesMenuOpen(false);
                        }}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-colors ${
                          selected
                            ? 'bg-[#ECFDF5] text-[#0B3B24]'
                            : 'hover:bg-[#F4F7F5] text-[#0B3B24]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="block text-xs font-extrabold">{p.name}</span>
                          <span className="block text-[11px] text-[#4A6B58] truncate">
                            {p.shortRole}
                          </span>
                        </div>
                        {selected && (
                          <Check className="h-4 w-4 text-[#157347] shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileEvaluatorOpen((v) => !v)}
              className="lg:hidden min-h-[38px] px-2.5 py-1.5 rounded-lg bg-white/15 text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap"
              aria-expanded={mobileEvaluatorOpen}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Panel</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Collapsible Evaluator Drawer */}
      {mobileEvaluatorOpen && (
        <div className="lg:hidden px-4 pt-4 max-w-md mx-auto w-full">
          <EvaluatorPanel
            activeProfile={activeProfile}
            activeScreen={activeScreen}
            accessibility={accessibility}
            kpis={kpis}
            onSelectProfile={handleSelectProfile}
            onSelectScreen={(s) => {
              navigateTo(s);
              setMobileEvaluatorOpen(false);
            }}
            onToggleSetting={handleToggleGlobalSetting}
            onOpenKpisModal={() => setKpisModalOpen(true)}
            onTestVoice={() =>
              speakText(
                'Prueba de guía por voz en Piura: Tarifa fija 4 soles, conductor verificado Carlos M.',
                true
              )
            }
          />
        </div>
      )}

      {/* Main Centered Smartphone + Side Evaluator Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Centered Smartphone Prototype Frame */}
        <div className="lg:col-span-7 flex flex-col items-center justify-start">
          {/* Screen Indicator Above Frame */}
          <div className="mb-2.5 flex items-center justify-between w-full max-w-[420px] px-1 text-xs font-bold text-[#375142]">
            <span>
              Pantalla {currentScreenMeta.id} de 8 · {currentScreenMeta.title}
            </span>
            <span className="font-mono-tabular text-[11px] text-[#157347]">
              {currentScreenMeta.rfs}
            </span>
          </div>

          {/* Smartphone Device Shell */}
          <div
            className={`w-full max-w-[420px] rounded-[2.25rem] border-[6px] shadow-2xl overflow-hidden flex flex-col transition-transform ${
              hapticPulse ? 'animate-haptic' : ''
            } ${
              hc
                ? 'high-contrast-scope bg-black text-white border-[#FFD700]'
                : 'bg-[#F4F7F5] text-[#0B3B24] border-[#0B3B24]'
            } ${accessibility.largeText ? 'phone-large-text' : ''}`}
            style={{ minHeight: '720px', maxHeight: '840px' }}
          >
            {/* Compact Mobile Top App Bar inside Phone */}
            <div
              className={`px-4 h-14 shrink-0 flex items-center justify-between gap-2 border-b ${
                hc
                  ? 'bg-black border-[#FFD700] text-white'
                  : 'bg-white border-[#D8E2DC] text-[#0B3B24]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {activeScreen !== ScreenId.HOME ? (
                  <button
                    type="button"
                    onClick={goBack}
                    aria-label="Regresar a la pantalla anterior"
                    className={`min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl ${
                      hc ? 'text-[#FFD700] hover:bg-white/10' : 'text-[#0B3B24] hover:bg-[#F4F7F5]'
                    }`}
                  >
                    <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                ) : (
                  <div
                    className={`h-8 w-8 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                      hc ? 'bg-[#FFD700] text-black' : 'bg-[#0B3B24] text-[#A3E635]'
                    }`}
                    aria-hidden="true"
                  >
                    IA
                  </div>
                )}
                <span className="text-sm font-extrabold truncate">
                  {currentScreenMeta.title}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleGlobalSetting('voiceGuide')}
                  aria-label={
                    accessibility.voiceGuide ? 'Desactivar guía por voz' : 'Activar guía por voz'
                  }
                  aria-pressed={accessibility.voiceGuide}
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl ${
                    accessibility.voiceGuide
                      ? hc
                        ? 'bg-[#FFD700] text-black'
                        : 'bg-[#ECFDF5] text-[#157347]'
                      : hc
                        ? 'text-white'
                        : 'text-[#4A6B58]'
                  }`}
                >
                  {accessibility.voiceGuide ? (
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Live Voice Synthesis Subtitle Banner (aria-live) */}
            {speechCaption && (
              <div
                role="status"
                aria-live="polite"
                className={`px-4 py-2 text-xs font-bold flex items-center gap-2 border-b shrink-0 ${
                  hc
                    ? 'bg-[#FFD700] text-black border-black'
                    : 'bg-[#0B3B24] text-[#A3E635] border-[#157347]'
                }`}
              >
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="line-clamp-2">{speechCaption}</span>
              </div>
            )}

            {/* Scrollable Screen Body */}
            <div className="flex-1 overflow-y-auto phone-scroll p-4">
              {activeScreen === ScreenId.HOME && (
                <Screen1Home
                  originCoords={originCoords}
                  originLabel={originLabel}
                  gpsStatus={gpsStatus}
                  destinationCoords={destinationCoords}
                  destinationText={destinationText}
                  selectedPresetId={selectedPresetId}
                  routeBundle={routeBundle}
                  routeLoading={routeLoading}
                  accessibility={accessibility}
                  offlineMode={offlineMode}
                  onRequestGps={detectUserLocation}
                  onSelectOriginPreset={(label, coords) => {
                    setOriginLabel(label);
                    setOriginCoords(coords);
                    setGpsStatus('manual');
                  }}
                  onOriginDragEnd={handleOriginDragEnd}
                  onChangeDestinationText={(val) => {
                    setDestinationText(val);
                    setSelectedPresetId(null);
                  }}
                  onSelectNominatimDestination={handleSelectNominatimDestination}
                  onSelectPresetDestination={handleSelectPresetDestination}
                  onMapPickDestination={handleMapPickDestination}
                  onOpenVoiceDictation={() => setVoiceModalMode('destination')}
                  onApplySmartSuggestion={async () => {
                    const utp = PIURA_DESTINATIONS[0];
                    setDestinationCoords({ lat: utp.lat, lng: utp.lng });
                    setDestinationText(utp.name);
                    setSelectedPresetId(utp.id);
                    setCongestionTriggered(false);
                    await recomputeRoutes(
                      originCoords,
                      originLabel,
                      { lat: utp.lat, lng: utp.lng },
                      utp.name,
                      offlineMode
                    );
                    navigateTo(ScreenId.ROUTE_CONFIRM);
                  }}
                  onSearchRoute={async () => {
                    setCongestionTriggered(false);
                    await recomputeRoutes(
                      originCoords,
                      originLabel,
                      destinationCoords,
                      currentDestinationLabel,
                      offlineMode
                    );
                    navigateTo(ScreenId.ROUTE_CONFIRM);
                  }}
                  onGoSimpleMode={() => navigateTo(ScreenId.SIMPLE_MODE)}
                  onGoAccessibility={() => navigateTo(ScreenId.ACCESSIBILITY)}
                />
              )}

              {activeScreen === ScreenId.ROUTE_CONFIRM && (
                <Screen2RouteConfirm
                  originCoords={originCoords}
                  originLabel={originLabel}
                  destinationCoords={destinationCoords}
                  destinationLabel={currentDestinationLabel}
                  routeBundle={routeBundle}
                  routeLoading={routeLoading}
                  accessibility={accessibility}
                  offlineMode={offlineMode}
                  onConfirmTrip={() => {
                    setCongestionTriggered(false);
                    setSosActive(false);
                    navigateTo(ScreenId.LIVE_TRIP);
                    speakText(
                      `Viaje confirmado hacia ${currentDestinationLabel}. Tu conductor ${VERIFIED_DRIVER.name} está en camino.`,
                      accessibility.voiceGuide
                    );
                  }}
                  onCancel={() => navigateTo(ScreenId.HOME)}
                  onAnnounceDetails={() =>
                    speakText(
                      `Tarifa fija ${currentFixedFare.toFixed(
                        2
                      )} soles. Conductor verificado ${VERIFIED_DRIVER.name}, placa ${VERIFIED_DRIVER.plate}.`,
                      true
                    )
                  }
                />
              )}

              {activeScreen === ScreenId.LIVE_TRIP && (
                <Screen3LiveTrip
                  originCoords={originCoords}
                  originLabel={originLabel}
                  destinationCoords={destinationCoords}
                  destinationLabel={currentDestinationLabel}
                  routeBundle={routeBundle}
                  accessibility={accessibility}
                  offlineMode={offlineMode}
                  congestionTriggered={congestionTriggered}
                  onTriggerCongestion={handleTriggerCongestion}
                  onOpenSafety={(triggerSos) => {
                    if (triggerSos) {
                      setSosActive(true);
                      fireHaptic([200, 100, 200]);
                      speakText(
                        'Alerta SOS activada. Enviando ubicación GPS en vivo a tu contacto de confianza y central de seguridad.',
                        true
                      );
                    }
                    navigateTo(ScreenId.SAFETY_SOS);
                  }}
                  onFinishTrip={handleFinishTrip}
                />
              )}

              {activeScreen === ScreenId.SIMPLE_MODE && (
                <Screen4SimpleMode
                  originCoords={originCoords}
                  originLabel={originLabel}
                  destinationCoords={destinationCoords}
                  destinationLabel={currentDestinationLabel}
                  routeBundle={routeBundle}
                  accessibility={accessibility}
                  offlineMode={offlineMode}
                  onToggleOffline={() => {
                    setOfflineMode((prev) => {
                      const next = !prev;
                      speakText(
                        next
                          ? 'Modo sin conexión activado. Ruta guardada offline, seguimos guiando sin datos.'
                          : 'Conexión restablecida con OpenStreetMap y OSRM.',
                        accessibility.voiceGuide || true
                      );
                      return next;
                    });
                    fireHaptic(35);
                  }}
                  onStartSimpleNav={() => {
                    speakText(
                      `Iniciando guía simple hacia ${currentDestinationLabel}.`,
                      true
                    );
                    fireHaptic(35);
                  }}
                  onReportTraffic={() => {
                    speakText(
                      'Tráfico reportado en Piura. Otros mototaxistas serán alertados.',
                      true
                    );
                    fireHaptic([80, 40, 80]);
                  }}
                  onOpenVoiceCommand={() => setVoiceModalMode('simple')}
                  onOpenDriverRequests={() => navigateTo(ScreenId.DRIVER_REQUEST)}
                  onExitSimpleMode={() => navigateTo(ScreenId.HOME)}
                />
              )}

              {activeScreen === ScreenId.SAFETY_SOS && (
                <Screen5SafetySOS
                  originCoords={originCoords}
                  originLabel={originLabel}
                  destinationCoords={destinationCoords}
                  destinationLabel={currentDestinationLabel}
                  routeBundle={routeBundle}
                  accessibility={accessibility}
                  offlineMode={offlineMode}
                  sosActive={sosActive}
                  shareLive={shareLive}
                  onToggleShareLive={() => {
                    setShareLive((prev) => !prev);
                    fireHaptic(30);
                  }}
                  onActivateSos={() => {
                    setSosActive(true);
                    fireHaptic([220, 80, 220, 80, 220]);
                    speakText(
                      'Alerta SOS activada. Ubicación en tiempo real enviada a Mamá y Central de Seguridad Piura.',
                      true
                    );
                  }}
                  onCancelSos={() => {
                    setSosActive(false);
                    speakText('Alerta SOS cancelada.', accessibility.voiceGuide);
                    fireHaptic(25);
                  }}
                  onBackToTrip={() => navigateTo(ScreenId.LIVE_TRIP)}
                />
              )}

              {activeScreen === ScreenId.ACCESSIBILITY && (
                <Screen6Accessibility
                  accessibility={accessibility}
                  onUpdateAccessibility={(patch) => {
                    setAccessibility((prev) => ({ ...prev, ...patch }));
                    fireHaptic(25);
                  }}
                  onOpenVoiceNoteDictation={() => setVoiceModalMode('driverNote')}
                  onRequestAssistedRide={() => {
                    speakText(
                      'Solicitud asistida guardada. El conductor verá tus requerimientos antes de aceptar.',
                      accessibility.voiceGuide || true
                    );
                    setCongestionTriggered(false);
                    navigateTo(ScreenId.ROUTE_CONFIRM);
                  }}
                  onPreviewDriverAlert={() => navigateTo(ScreenId.DRIVER_REQUEST)}
                />
              )}

              {activeScreen === ScreenId.SUMMARY && (
                <Screen7Summary
                  destinationLabel={currentDestinationLabel}
                  fixedFareSoles={currentFixedFare}
                  totalMinutes={lastTripMetrics.total}
                  savedMinutes={lastTripMetrics.saved}
                  accessibility={accessibility}
                  onSubmitSurvey={handleSubmitSurvey}
                />
              )}

              {activeScreen === ScreenId.DRIVER_REQUEST && (
                <Screen8DriverRequest
                  activeProfile={activeProfile}
                  originLabel={originLabel}
                  destinationLabel={currentDestinationLabel}
                  distanceKm={currentDistanceKm}
                  fixedFareSoles={currentFixedFare}
                  accessibility={accessibility}
                  driverStats={driverStats}
                  onAcceptRequest={() => {
                    setDriverStats((prev) => ({
                      trips: prev.trips + 1,
                      earnings: prev.earnings + currentFixedFare,
                      savedMinutes: prev.savedMinutes + 6,
                    }));
                    speakText(
                      'Viaje aceptado. Recuerda las indicaciones de asistencia del pasajero al llegar.',
                      accessibility.voiceGuide || true
                    );
                    navigateTo(ScreenId.SIMPLE_MODE);
                  }}
                  onRejectRequest={() => fireHaptic(25)}
                />
              )}
            </div>

            {/* Bottom Thumb-Zone Navigation inside Phone */}
            <nav
              aria-label="Navegación principal del aplicativo móvil"
              className={`h-14 shrink-0 grid grid-cols-4 border-t ${
                hc
                  ? 'bg-black border-[#FFD700] text-white'
                  : 'bg-white border-[#D8E2DC] text-[#4A6B58]'
              }`}
            >
              {[
                { id: ScreenId.HOME, label: 'Inicio', icon: Home },
                { id: ScreenId.LIVE_TRIP, label: 'Viaje IA', icon: MapIcon },
                { id: ScreenId.SAFETY_SOS, label: 'Seguro', icon: ShieldCheck },
                { id: ScreenId.ACCESSIBILITY, label: 'Acceso', icon: Accessibility },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeScreen === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateTo(tab.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                      active
                        ? hc
                          ? 'text-[#FFD700] underline underline-offset-4'
                          : 'text-[#157347]'
                        : hc
                          ? 'text-white/80'
                          : 'text-[#4A6B58] hover:text-[#0B3B24]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Right Side Evaluator Panel (Desktop) */}
        <div className="hidden lg:block lg:col-span-5 sticky top-20">
          <EvaluatorPanel
            activeProfile={activeProfile}
            activeScreen={activeScreen}
            accessibility={accessibility}
            kpis={kpis}
            onSelectProfile={handleSelectProfile}
            onSelectScreen={navigateTo}
            onToggleSetting={handleToggleGlobalSetting}
            onOpenKpisModal={() => setKpisModalOpen(true)}
            onTestVoice={() =>
              speakText(
                'Prueba de guía por voz en Piura: Tarifa fija 4 soles, conductor verificado Carlos M., placa A1B 234.',
                true
              )
            }
          />
        </div>
      </main>

      {/* Voice Dictation Modal (Web Speech API + Fallback) */}
      <VoiceDictationModal
        isOpen={voiceModalMode !== null}
        title={
          voiceModalMode === 'destination'
            ? 'Dictar destino en Piura'
            : voiceModalMode === 'driverNote'
              ? 'Dictar nota al conductor'
              : 'Comando por voz (Modo Simple)'
        }
        suggestions={
          voiceModalMode === 'destination'
            ? [
                'Universidad UTP Piura',
                'Mercado Central de Piura',
                'Óvalo Grau',
                'Hospital Cayetano Heredia',
              ]
            : voiceModalMode === 'driverNote'
              ? [
                  'Espere en la puerta por favor',
                  'Llevo silla de ruedas plegable',
                  'Avise con su voz al llegar',
                ]
              : [
                  'Ir a Universidad UTP Piura',
                  'Avisar tráfico en Avenida Sullana',
                  'Ver nueva solicitud de viaje',
                ]
        }
        highContrast={hc}
        onResult={handleVoiceResult}
        onClose={() => setVoiceModalMode(null)}
      />

      {/* Live Pilot KPIs Modal */}
      <PilotKpisModal
        isOpen={kpisModalOpen}
        kpis={kpis}
        onClose={() => setKpisModalOpen(false)}
      />
    </div>
  );
}
