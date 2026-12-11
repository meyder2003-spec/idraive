import {
  DriverInfo,
  LatLngPoint,
  PilotKPIs,
  PiuraDestination,
  ProfileId,
  UserProfile,
} from '../types/app';

export const PLAZA_DE_ARMAS_COORDS: LatLngPoint = {
  lat: -5.1945,
  lng: -80.6328,
};

export const PIURA_ORIGINS: Array<{ label: string; coords: LatLngPoint }> = [
  {
    label: 'Plaza de Armas de Piura (Centro)',
    coords: { lat: -5.1945, lng: -80.6328 },
  },
  {
    label: 'Parque Infantil Miguel Cortés',
    coords: { lat: -5.1912, lng: -80.6368 },
  },
  {
    label: 'Óvalo Grau - Centro de Piura',
    coords: { lat: -5.1981, lng: -80.6366 },
  },
  {
    label: 'Av. Sánchez Cerro cdra. 4',
    coords: { lat: -5.1904, lng: -80.6326 },
  },
];

export const PIURA_DESTINATIONS: PiuraDestination[] = [
  {
    id: 'utp-piura',
    name: 'Universidad UTP Piura',
    zone: 'Av. Vice / Sector Noroeste',
    lat: -5.1825,
    lng: -80.6489,
    optimalMinutes: 9,
    congestedMinutes: 15,
    distanceKm: 2.8,
    fixedFareSoles: 4.0,
    optimalVia: 'Calle Lima y Av. Loreto (evita congestión)',
    congestedVia: 'Av. Sullana y Av. Sánchez Cerro',
  },
  {
    id: 'mercado-central',
    name: 'Mercado Central de Piura',
    zone: 'Complejo de Mercados',
    lat: -5.1932,
    lng: -80.6396,
    optimalMinutes: 6,
    congestedMinutes: 12,
    distanceKm: 1.3,
    fixedFareSoles: 3.5,
    optimalVia: 'Calle Lima y Jr. Blas de Atienza',
    congestedVia: 'Av. Sullana (carga y descarga)',
  },
  {
    id: 'ovalo-grau',
    name: 'Óvalo Grau',
    zone: 'Av. Grau con Av. Loreto',
    lat: -5.1981,
    lng: -80.6366,
    optimalMinutes: 5,
    congestedMinutes: 10,
    distanceKm: 1.0,
    fixedFareSoles: 3.0,
    optimalVia: 'Calle Ayacucho y Av. Loreto',
    congestedVia: 'Av. Grau directa (hora punta)',
  },
  {
    id: 'hospital-cayetano',
    name: 'Hospital Cayetano Heredia',
    zone: 'Castilla / Av. Independencia',
    lat: -5.1973,
    lng: -80.6145,
    optimalMinutes: 10,
    congestedMinutes: 17,
    distanceKm: 2.9,
    fixedFareSoles: 4.5,
    optimalVia: 'Puente Bolognesi y Av. Progreso',
    congestedVia: 'Puente Sánchez Cerro (embotellamiento)',
  },
];

export const VERIFIED_DRIVER: DriverInfo = {
  id: 'carlos-m',
  name: 'Carlos M.',
  verified: true,
  plate: 'A1B-234',
  rating: 4.9,
  totalTrips: 1240,
  vehicleModel: 'Bajaj Torito · Verde',
  avatarKey: 'carlos',
};

export const USER_PROFILES: Record<ProfileId, UserProfile> = {
  [ProfileId.CAMILA]: {
    id: ProfileId.CAMILA,
    name: 'Camila',
    shortRole: 'Pasajera Estándar',
    description:
      'Estudiante universitaria en Piura que busca puntualidad, tarifa clara y evitar embotellamientos.',
    defaultScreen: 1,
    accessibilityDefaults: {
      voiceGuide: false,
      highContrast: false,
      largeText: false,
      hapticAlerts: true,
      needsBoardingHelp: false,
      hasFoldableWheelchair: false,
      driverNote: '',
    },
  },
  [ProfileId.ROSA]: {
    id: ProfileId.ROSA,
    name: 'Rosa',
    shortRole: 'Discapacidad Visual',
    description:
      'Usuario con baja visión; requiere lectura automática por voz, alto contraste y texto grande.',
    defaultScreen: 6,
    accessibilityDefaults: {
      voiceGuide: true,
      highContrast: true,
      largeText: true,
      hapticAlerts: true,
      needsBoardingHelp: false,
      hasFoldableWheelchair: false,
      driverNote: 'Por favor, avise con su voz al llegar y confirme mi nombre.',
    },
  },
  [ProfileId.MARCO]: {
    id: ProfileId.MARCO,
    name: 'Marco',
    shortRole: 'Discapacidad Motriz',
    description:
      'Usuario con silla de ruedas plegable que necesita asistencia previa confirmada por el conductor.',
    defaultScreen: 6,
    accessibilityDefaults: {
      voiceGuide: false,
      highContrast: false,
      largeText: false,
      hapticAlerts: true,
      needsBoardingHelp: true,
      hasFoldableWheelchair: true,
      driverNote: 'Espere en la puerta por favor, llevo silla de ruedas plegable.',
    },
  },
  [ProfileId.PEDRO]: {
    id: ProfileId.PEDRO,
    name: 'Don Pedro (58)',
    shortRole: 'Conductor Modo Simple',
    description:
      'Mototaxista con baja experiencia digital; necesita controles gigantes, voz y soporte offline.',
    defaultScreen: 4,
    accessibilityDefaults: {
      voiceGuide: true,
      highContrast: false,
      largeText: true,
      hapticAlerts: true,
      needsBoardingHelp: false,
      hasFoldableWheelchair: false,
      driverNote: '',
    },
  },
};

export const INITIAL_PILOT_KPIS: PilotKPIs = {
  completedTrips: 24,
  avgTimeSavedMin: 6.2,
  taskCompletionNoHelpPct: 94,
  avgSafetyScore: 4.8,
  avgEaseOfUse: 4.7,
  wouldUseAgainPct: 96,
  totalReviews: 24,
};

export const SCREEN_METADATA: Array<{ id: number; title: string; rfs: string }> = [
  { id: 1, title: 'Inicio Pasajero', rfs: 'RF01 · RF10 · RF12' },
  { id: 2, title: 'Ruta Sugerida', rfs: 'RF02 · RF11 · RF12' },
  { id: 3, title: 'Viaje en Curso IA', rfs: 'RF03 · RF04 · RF05 · RF06 · RF13' },
  { id: 4, title: 'Modo Simple', rfs: 'RF07 · RF08' },
  { id: 5, title: 'Viaje Seguro SOS', rfs: 'RF11 · RF13' },
  { id: 6, title: 'Accesibilidad', rfs: 'RF09 · RF14' },
  { id: 7, title: 'Resumen y Métricas', rfs: 'RF06 · RF10' },
  { id: 8, title: 'Modo Conductor', rfs: 'RF07 · RF14' },
];
