import type { Property } from '../services/catalog/types';
import type { SearchFilters } from './search';

/**
 * Selección de ubicación del buscador de portada: «» (todas), «Municipio::» (todo el municipio)
 * o «Municipio::Zona». Lógica pura, sin mapa ni React.
 */
export type ZoneKey = string;

export const zoneKey = (municipality: string, zone = ''): ZoneKey => (municipality ? `${municipality}::${zone}` : '');

export function parseZoneKey(key: ZoneKey): { municipality: string; zone: string } {
  if (!key) return { municipality: '', zone: '' };
  const i = key.indexOf('::');
  return i < 0 ? { municipality: key, zone: '' } : { municipality: key.slice(0, i), zone: key.slice(i + 2) };
}

export const filtersZoneKey = (f: SearchFilters): ZoneKey => zoneKey(f.municipality, f.municipality ? f.zone : '');

/** ¿El inmueble queda dentro de la selección? La selección vacía incluye todos */
export function inZone(p: Property, key: ZoneKey): boolean {
  if (!key) return true;
  const { municipality, zone } = parseZoneKey(key);
  if (p.location.municipality !== municipality) return false;
  return !zone || p.location.zone === zone;
}

/**
 * Aplica la selección a los filtros. La provincia se deja vacía: el municipio ya la determina y
 * repetirla mostraría «Cáceres» dos veces en los filtros activos.
 */
export function applyZone(f: SearchFilters, key: ZoneKey): SearchFilters {
  const { municipality, zone } = parseZoneKey(key);
  return { ...f, province: '', municipality, zone };
}

/** Los mismos filtros sin ubicación: lo que se muestra en el mapa para poder elegir zona */
export const withoutLocation = (f: SearchFilters): SearchFilters => ({ ...f, province: '', municipality: '', zone: '' });

export interface ZoneGroup {
  municipality: string;
  key: ZoneKey;
  count: number;
  zones: { zone: string; key: ZoneKey; properties: Property[] }[];
}

const byName = (a: string, b: string) => a.localeCompare(b, 'es');

/** Municipios (los de más inmuebles primero) con sus zonas en orden alfabético */
export function zoneGroups(list: Property[]): ZoneGroup[] {
  const groups = new Map<string, Map<string, Property[]>>();
  for (const p of list) {
    const { municipality, zone } = p.location;
    if (!municipality) continue;
    const zones = groups.get(municipality) ?? new Map<string, Property[]>();
    zones.set(zone, [...(zones.get(zone) ?? []), p]);
    groups.set(municipality, zones);
  }
  return [...groups.entries()]
    .map(([municipality, zones]) => ({
      municipality,
      key: zoneKey(municipality),
      count: [...zones.values()].reduce((n, ps) => n + ps.length, 0),
      zones: [...zones.entries()].sort(([a], [b]) => byName(a, b)).map(([zone, properties]) => ({ zone, key: zoneKey(municipality, zone), properties })),
    }))
    .sort((a, b) => b.count - a.count || byName(a.municipality, b.municipality));
}

/** Texto de la selección: «Moctezuma, Cáceres», «Cáceres» o vacío */
export function zoneLabel(key: ZoneKey): string {
  const { municipality, zone } = parseZoneKey(key);
  if (!municipality) return '';
  return zone && zone !== municipality ? `${zone}, ${municipality}` : municipality;
}
