/**
 * Repositorio del catálogo: único punto de acceso a los inmuebles para la interfaz.
 * La demo arranca con el catálogo local (síncrono, sin parpadeos). `reloadCatalog` permite
 * sustituir la fuente por otro proveedor (p. ej. el adaptador de Inmobigrama) sin tocar componentes.
 */
import { localProvider, localSnapshotRecords, SNAPSHOT_DATE } from './localProvider';
import { buildCatalog } from './pipeline';
import type { PropertyProvider } from './provider';
import type { CatalogLoadResult, Operation, Property } from './types';

let state: CatalogLoadResult = buildCatalog(localSnapshotRecords, {
  system: 'web-original',
  retrievedAt: SNAPSHOT_DATE,
  source: localProvider.id,
});

const listeners = new Set<() => void>();

if (import.meta.env?.DEV && (state.rejected.length || state.duplicates.length)) {
  console.warn('[catálogo] registros descartados', state.rejected, 'duplicados', state.duplicates);
}

export function getCatalogState(): CatalogLoadResult {
  return state;
}

export function subscribeCatalog(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Recarga desde otro proveedor. Si falla, se conserva el catálogo actual. */
export async function reloadCatalog(provider: PropertyProvider, signal?: AbortSignal): Promise<CatalogLoadResult> {
  const records = await provider.fetchRecords(signal);
  const next = buildCatalog(records, { system: provider.id === localProvider.id ? 'web-original' : 'inmobigrama', retrievedAt: new Date().toISOString(), source: provider.id });
  state = next;
  listeners.forEach((l) => l());
  return next;
}

export const isActive = (p: Property) => p.status === 'disponible' || p.status === 'reservado';
export const isClosed = (p: Property) => p.status === 'vendido' || p.status === 'alquilado';

export function allProperties(): Property[] {
  return state.properties;
}

/** Inmuebles comercializables (disponibles y reservados). Los vendidos nunca se mezclan aquí. */
export function activeProperties(operation?: Operation): Property[] {
  return state.properties.filter((p) => isActive(p) && (!operation || p.operation === operation));
}

export function closedProperties(): Property[] {
  return state.properties.filter(isClosed).sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99));
}

export function featuredProperties(): Property[] {
  return activeProperties().sort((a, b) => {
    if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
    if (a.status !== b.status) return a.status === 'disponible' ? -1 : 1;
    return (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99);
  });
}

export function propertyBySlug(slug: string): Property | undefined {
  return state.properties.find((p) => p.slug === slug);
}

export function propertyByRef(ref: string): Property | undefined {
  const r = ref.trim().toLowerCase();
  return state.properties.find((p) => p.ref.toLowerCase() === r);
}

/** Inmuebles similares: misma operación y activos, priorizando municipio, tipo y precio cercano. */
export function relatedProperties(p: Property, n = 3): Property[] {
  return activeProperties(p.operation)
    .filter((x) => x.id !== p.id)
    .map((x) => {
      let score = 0;
      if (x.location.municipality === p.location.municipality) score += 3;
      if (x.type === p.type) score += 2;
      if (x.location.zone === p.location.zone) score += 1;
      score -= Math.abs(x.price.current - p.price.current) / Math.max(p.price.current, 1);
      return { x, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((s) => s.x);
}

const uniqSorted = (arr: string[]) => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));

/** Opciones de filtros derivadas del catálogo real */
export function catalogOptions(operation?: Operation) {
  const list = activeProperties(operation);
  return {
    provinces: uniqSorted(list.map((p) => p.location.province)),
    municipalities: (province?: string) => uniqSorted(list.filter((p) => !province || p.location.province === province).map((p) => p.location.municipality)),
    zones: (municipality?: string) => uniqSorted(list.filter((p) => !municipality || p.location.municipality === municipality).map((p) => p.location.zone)),
    types: uniqSorted(list.map((p) => p.type)),
    conditions: uniqSorted(list.map((p) => p.condition ?? '')),
    maxBedrooms: Math.max(0, ...list.map((p) => p.rooms.bedrooms ?? 0)),
    maxBathrooms: Math.max(0, ...list.map((p) => p.rooms.bathrooms ?? 0)),
  };
}
