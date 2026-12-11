export enum ScreenId {
  HOME = 1,
  ROUTE_CONFIRM = 2,
  LIVE_TRIP = 3,
  SIMPLE_MODE = 4,
  SAFETY_SOS = 5,
  ACCESSIBILITY = 6,
  SUMMARY = 7,
  DRIVER_REQUEST = 8,
}

export enum ProfileId {
  CAMILA = 'camila',
  ROSA = 'rosa',
  MARCO = 'marco',
  PEDRO = 'pedro',
}

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export type GpsOriginStatus = 'locating' | 'gps' | 'default-piura' | 'manual';

export interface NominatimSuggestion {
  placeId: number;
  title: string;
  subtitle: string;
  fullDisplayName: string;
  lat: number;
  lng: number;
}

export interface RouteOption {
  coords: [number, number][]; // [lat, lng]
  distanceKm: number;
  durationMin: number;
  summary: string;
  steps: string[];
}

export interface ComputedRouteBundle {
  origin: LatLngPoint;
  originLabel: string;
  destination: LatLngPoint;
  destinationLabel: string;
  routeA: RouteOption;
  routeB: RouteOption;
  fixedFareSoles: number;
  source: 'osrm' | 'cached';
  savedAt: number;
}

export interface UserProfile {
  id: ProfileId;
  name: string;
  shortRole: string;
  description: string;
  defaultScreen: ScreenId;
  accessibilityDefaults: {
    voiceGuide: boolean;
    highContrast: boolean;
    largeText: boolean;
    hapticAlerts: boolean;
    needsBoardingHelp: boolean;
    hasFoldableWheelchair: boolean;
    driverNote: string;
  };
}

export interface AccessibilitySettings {
  voiceGuide: boolean;
  highContrast: boolean;
  largeText: boolean;
  hapticAlerts: boolean;
  needsBoardingHelp: boolean;
  hasFoldableWheelchair: boolean;
  driverNote: string;
}

export interface PiuraDestination {
  id: string;
  name: string;
  zone: string;
  lat: number;
  lng: number;
  optimalMinutes: number;
  congestedMinutes: number;
  distanceKm: number;
  fixedFareSoles: number;
  optimalVia: string;
  congestedVia: string;
}

export interface DriverInfo {
  id: string;
  name: string;
  verified: boolean;
  plate: string;
  rating: number;
  totalTrips: number;
  vehicleModel: string;
  avatarKey: 'carlos' | 'pedro';
}

export interface PilotKPIs {
  completedTrips: number;
  avgTimeSavedMin: number;
  taskCompletionNoHelpPct: number;
  avgSafetyScore: number;
  avgEaseOfUse: number;
  wouldUseAgainPct: number;
  totalReviews: number;
}

export interface SurveySubmission {
  stars: number;
  safetyScore: number;
  easeOfUse: number;
  wouldUseAgain: boolean;
}
