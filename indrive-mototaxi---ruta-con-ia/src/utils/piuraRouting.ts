import { PLAZA_DE_ARMAS_COORDS } from '../data/piuraData';
import {
  ComputedRouteBundle,
  GpsOriginStatus,
  LatLngPoint,
  NominatimSuggestion,
  RouteOption,
} from '../types/app';

const OFFLINE_CACHE_KEY = 'indrive_piura_offline_route_v1';
let memoryCachedBundle: ComputedRouteBundle | null = null;

interface NominatimRaw {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  name?: string;
}

interface OsrmStep {
  name?: string;
  distance?: number;
  maneuver?: {
    type?: string;
    modifier?: string;
  };
}

interface OsrmRoute {
  distance: number;
  duration: number;
  geometry: {
    coordinates: [number, number][]; // [lng, lat]
  };
  legs?: Array<{
    summary?: string;
    steps?: OsrmStep[];
  }>;
}

export function saveOfflineRouteCache(bundle: ComputedRouteBundle): void {
  memoryCachedBundle = bundle;
  try {
    localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(bundle));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadOfflineRouteCache(): ComputedRouteBundle | null {
  if (memoryCachedBundle) return memoryCachedBundle;
  try {
    const raw = localStorage.getItem(OFFLINE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ComputedRouteBundle;
    if (parsed?.routeA?.coords?.length > 1) {
      memoryCachedBundle = parsed;
      return parsed;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

export function calculateFixedFareSoles(distanceKm: number): number {
  const raw = 2.4 + distanceKm * 0.65;
  const rounded = Math.round(raw * 2) / 2; // Nearest S/ 0.50
  return Math.max(3.0, Math.min(12.0, rounded));
}

export function isWithinPiuraRegion(lat: number, lng: number): boolean {
  const dLat = Math.abs(lat - PLAZA_DE_ARMAS_COORDS.lat);
  const dLng = Math.abs(lng - PLAZA_DE_ARMAS_COORDS.lng);
  return dLat < 0.25 && dLng < 0.25;
}

export async function requestPiuraGeolocation(): Promise<{
  coords: LatLngPoint;
  label: string;
  status: GpsOriginStatus;
}> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return {
      coords: PLAZA_DE_ARMAS_COORDS,
      label: 'Plaza de Armas de Piura',
      status: 'default-piura',
    };
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        if (isWithinPiuraRegion(latitude, longitude)) {
          const street = await reverseGeocodePiura(latitude, longitude);
          resolve({
            coords: { lat: latitude, lng: longitude },
            label: street || 'Mi ubicación GPS en Piura',
            status: 'gps',
          });
        } else {
          // If browser/emulator is outside Piura, center cleanly in Piura while respecting fallback
          resolve({
            coords: PLAZA_DE_ARMAS_COORDS,
            label: 'Plaza de Armas de Piura (centro de piloto)',
            status: 'default-piura',
          });
        }
      },
      () => {
        resolve({
          coords: PLAZA_DE_ARMAS_COORDS,
          label: 'Plaza de Armas de Piura',
          status: 'default-piura',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 4500,
        maximumAge: 60000,
      }
    );
  });
}

export async function searchPiuraPlaces(query: string): Promise<NominatimSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
    `${trimmed} Piura Peru`
  )}&limit=5&addressdetails=1`;

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error('Nominatim search error');
  }

  const data = (await response.json()) as NominatimRaw[];
  return data.map((item) => {
    const parts = item.display_name.split(',').map((p) => p.trim());
    const title = item.name || parts[0] || trimmed;
    const subtitle = parts.slice(1, 4).join(', ') || 'Piura, Perú';
    return {
      placeId: item.place_id,
      title,
      subtitle,
      fullDisplayName: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    };
  });
}

export async function reverseGeocodePiura(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Reverse failed');
    const data = (await res.json()) as {
      name?: string;
      address?: {
        road?: string;
        suburb?: string;
        neighbourhood?: string;
        city?: string;
      };
    };
    const road = data.name || data.address?.road;
    const area = data.address?.suburb || data.address?.neighbourhood || data.address?.city || 'Piura';
    if (road) return `${road}, ${area}`;
    return `${area} (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  } catch {
    return `Punto en Piura (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  }
}

function translateManeuverToSpanish(step: OsrmStep): string {
  const dist = Math.round(step.distance ?? 0);
  const road = step.name?.trim() ? `por ${step.name.trim()}` : 'por la vía principal';
  const mod = step.maneuver?.modifier || '';
  const type = step.maneuver?.type || '';

  if (type === 'arrive') return `Llegada a destino (${dist} m)`;
  if (type === 'depart') return `Inicia ${road} (${dist} m)`;
  if (mod.includes('left')) return `Gira a la izquierda ${road} (${dist} m)`;
  if (mod.includes('right')) return `Gira a la derecha ${road} (${dist} m)`;
  if (mod.includes('uturn')) return `Retorna en U ${road} (${dist} m)`;
  return `Continúa ${road} (${dist} m)`;
}

function parseOsrmRoute(raw: OsrmRoute, congestionFactor = 1): RouteOption {
  const coords: [number, number][] = raw.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  const distanceKm = Math.max(0.4, Number((raw.distance / 1000).toFixed(1)));
  // Mototaxis in urban Piura average slightly slower in traffic than ideal car free-flow
  const baseMinutes = Math.max(3, Math.round((raw.duration / 60) * 1.18 * congestionFactor));

  const leg = raw.legs?.[0];
  const summary = leg?.summary?.trim() || 'Vías principales de Piura';
  const rawSteps = leg?.steps ?? [];
  const steps = rawSteps
    .filter((s) => (s.distance ?? 0) > 15 || s.maneuver?.type === 'arrive')
    .slice(0, 6)
    .map(translateManeuverToSpanish);

  return {
    coords,
    distanceKm,
    durationMin: baseMinutes,
    summary,
    steps:
      steps.length > 0
        ? steps
        : [
            `Avanza ${Math.round(distanceKm * 500)} m por ${summary}`,
            `Continúa directo hacia el destino`,
          ],
  };
}

function synthesizeAlternativeCoords(primary: [number, number][]): [number, number][] {
  if (primary.length < 3) return primary;
  return primary.map(([lat, lng], idx) => {
    if (idx === 0 || idx === primary.length - 1) return [lat, lng];
    const progress = Math.sin((idx / (primary.length - 1)) * Math.PI);
    // Subtle urban block offset (~140m) to represent adjacent parallel avenue
    return [lat + 0.0011 * progress, lng - 0.0012 * progress];
  });
}

function buildFallbackOfflineBundle(
  origin: LatLngPoint,
  originLabel: string,
  destination: LatLngPoint,
  destinationLabel: string
): ComputedRouteBundle {
  const mid1: [number, number] = [
    origin.lat + (destination.lat - origin.lat) * 0.35 + 0.0008,
    origin.lng + (destination.lng - origin.lng) * 0.25,
  ];
  const mid2: [number, number] = [
    origin.lat + (destination.lat - origin.lat) * 0.72,
    origin.lng + (destination.lng - origin.lng) * 0.68 - 0.0009,
  ];

  const coordsA: [number, number][] = [
    [origin.lat, origin.lng],
    mid1,
    mid2,
    [destination.lat, destination.lng],
  ];
  const coordsB = synthesizeAlternativeCoords(coordsA);

  const approxKm = Math.max(
    1.0,
    Number((Math.hypot(destination.lat - origin.lat, destination.lng - origin.lng) * 111 * 1.25).toFixed(1))
  );
  const optimalMin = Math.max(5, Math.round(approxKm * 3.1));

  return {
    origin,
    originLabel,
    destination,
    destinationLabel,
    routeA: {
      coords: coordsA,
      distanceKm: approxKm,
      durationMin: optimalMin,
      summary: 'Calle Lima y Av. Loreto (Caché)',
      steps: [
        'Inicia por Calle Lima hacia el norte (300 m)',
        'Continúa por Av. Loreto evitando Av. Sullana (650 m)',
        `Llegada a ${destinationLabel}`,
      ],
    },
    routeB: {
      coords: coordsB,
      distanceKm: Number((approxKm * 1.08).toFixed(1)),
      durationMin: optimalMin + 6,
      summary: 'Av. Sullana (Congestión estimada)',
      steps: [
        'Avanza por Av. Grau hacia Av. Sullana',
        'Tramo congestionado en Mercado / Av. Sullana',
        `Llegada a ${destinationLabel}`,
      ],
    },
    fixedFareSoles: calculateFixedFareSoles(approxKm),
    source: 'cached',
    savedAt: Date.now(),
  };
}

export async function fetchPiuraRoutes(
  origin: LatLngPoint,
  originLabel: string,
  destination: LatLngPoint,
  destinationLabel: string,
  offlineMode: boolean
): Promise<ComputedRouteBundle> {
  const cached = loadOfflineRouteCache();
  if (offlineMode && cached) {
    return { ...cached, source: 'cached' };
  }

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&alternatives=true&steps=true`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`OSRM status ${response.status}`);
    }
    const data = (await response.json()) as { code?: string; routes?: OsrmRoute[] };
    const routes = data.routes ?? [];
    if (data.code !== 'Ok' || routes.length === 0) {
      throw new Error('No OSRM route found');
    }

    const sorted = [...routes].sort((a, b) => a.duration - b.duration);
    const routeA = parseOsrmRoute(sorted[0], 1);

    let routeB: RouteOption;
    if (sorted.length > 1) {
      routeB = parseOsrmRoute(sorted[1], 1.42);
      if (routeB.durationMin <= routeA.durationMin + 3) {
        routeB = { ...routeB, durationMin: routeA.durationMin + 6 };
      }
    } else {
      routeB = {
        coords: synthesizeAlternativeCoords(routeA.coords),
        distanceKm: Number((routeA.distanceKm * 1.12).toFixed(1)),
        durationMin: routeA.durationMin + 6,
        summary: 'Av. Sullana / vía con congestión',
        steps: [
          'Desvío por tramo alterno con tráfico pesado',
          ...routeA.steps.slice(1),
        ],
      };
    }

    const bundle: ComputedRouteBundle = {
      origin,
      originLabel,
      destination,
      destinationLabel,
      routeA,
      routeB,
      fixedFareSoles: calculateFixedFareSoles(routeA.distanceKm),
      source: 'osrm',
      savedAt: Date.now(),
    };
    saveOfflineRouteCache(bundle);
    return bundle;
  } catch {
    if (cached) {
      return { ...cached, source: 'cached' };
    }
    const fallback = buildFallbackOfflineBundle(origin, originLabel, destination, destinationLabel);
    saveOfflineRouteCache(fallback);
    return fallback;
  }
}

export async function fetchDetourFromPosition(
  currentPos: LatLngPoint,
  destination: LatLngPoint,
  fallbackRouteBCoords: [number, number][],
  offlineMode: boolean
): Promise<[number, number][]> {
  if (!offlineMode) {
    try {
      // Request alternative route from current mototaxi position
      const url = `https://router.project-osrm.org/route/v1/driving/${currentPos.lng},${currentPos.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&alternatives=true`;
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as { routes?: OsrmRoute[] };
        const routes = data.routes ?? [];
        const picked = routes.length > 1 ? routes[1] : routes[0];
        if (picked?.geometry?.coordinates?.length > 2) {
          const coords = picked.geometry.coordinates.map(
            ([lng, lat]) => [lat, lng] as [number, number]
          );
          if (routes.length === 1) {
            return [[currentPos.lat, currentPos.lng], ...synthesizeAlternativeCoords(coords).slice(1)];
          }
          return [[currentPos.lat, currentPos.lng], ...coords.slice(1)];
        }
      }
    } catch {
      // Fall through to synthesized / alternative route
    }
  }

  // Fallback: connect currentPos smoothly to second half of routeB
  if (fallbackRouteBCoords.length >= 2) {
    const tail = fallbackRouteBCoords.slice(Math.floor(fallbackRouteBCoords.length * 0.35));
    return [[currentPos.lat, currentPos.lng], ...tail];
  }
  return [
    [currentPos.lat, currentPos.lng],
    [destination.lat, destination.lng],
  ];
}
