/**
 * Preparación de la sincronización: compara el catálogo actual con un lote entrante ya normalizado
 * y validado, y describe las altas, modificaciones, cambios de precio, cambios de estado y retiradas.
 * Es una función pura: nunca modifica las listas que recibe.
 */
import type { ListingStatus, Property } from './types';

export interface PriceChange {
  property: Property;
  from: number;
  to: number;
}
export interface StatusChange {
  property: Property;
  from: ListingStatus;
  to: ListingStatus;
}
export interface FieldUpdate {
  property: Property;
  fields: string[];
}

export interface SyncPlan {
  added: Property[];
  updated: FieldUpdate[];
  priceChanges: PriceChange[];
  statusChanges: StatusChange[];
  removed: Property[];
  unchanged: number;
}

/** Campos que se comparan como «modificación» (precio y estado se informan aparte) */
const COMPARED: Record<string, (p: Property) => unknown> = {
  operation: (p) => p.operation,
  type: (p) => p.type,
  location: (p) => p.location,
  surface: (p) => p.surface,
  rooms: (p) => p.rooms,
  floor: (p) => [p.floor, p.buildingFloors],
  condition: (p) => [p.condition, p.age],
  fees: (p) => [p.communityFees, p.ibi],
  amenities: (p) => p.amenities,
  features: (p) => p.features,
  energy: (p) => p.energy,
  documentation: (p) => p.documentation,
  purchaseCosts: (p) => p.purchaseCosts,
  description: (p) => p.description,
  photos: (p) => p.media.photos.map((x) => x.src),
  videos: (p) => p.media.videos,
  virtualTours: (p) => p.media.virtualTours,
};

/** JSON con claves ordenadas, para comparar objetos sin depender del orden de sus propiedades */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  if (v && typeof v === 'object') {
    return `{${Object.keys(v as object)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(v ?? null);
}

/** Clave de correspondencia: identificador de origen si existe, si no la referencia comercial */
export function matchKey(p: Property): string {
  return p.sourceId ? `src:${p.sourceId}` : `ref:${p.ref.trim().toLowerCase()}`;
}

export function computeSyncPlan(current: readonly Property[], incoming: readonly Property[]): SyncPlan {
  const byKey = new Map<string, Property>();
  const byRef = new Map<string, Property>();
  for (const p of current) {
    byKey.set(matchKey(p), p);
    byRef.set(p.ref.trim().toLowerCase(), p);
  }
  const seen = new Set<Property>();
  const plan: SyncPlan = { added: [], updated: [], priceChanges: [], statusChanges: [], removed: [], unchanged: 0 };

  for (const next of incoming) {
    const prev = byKey.get(matchKey(next)) ?? byRef.get(next.ref.trim().toLowerCase());
    if (!prev) {
      plan.added.push(next);
      continue;
    }
    seen.add(prev);
    let changed = false;
    if (prev.price.current !== next.price.current) {
      plan.priceChanges.push({ property: next, from: prev.price.current, to: next.price.current });
      changed = true;
    }
    if (prev.status !== next.status) {
      plan.statusChanges.push({ property: next, from: prev.status, to: next.status });
      changed = true;
    }
    const fields = Object.entries(COMPARED)
      .filter(([, get]) => stable(get(prev)) !== stable(get(next)))
      .map(([k]) => k);
    if (fields.length) {
      plan.updated.push({ property: next, fields });
      changed = true;
    }
    if (!changed) plan.unchanged++;
  }
  plan.removed = current.filter((p) => !seen.has(p));
  return plan;
}

export const planIsEmpty = (plan: SyncPlan) =>
  !plan.added.length && !plan.updated.length && !plan.priceChanges.length && !plan.statusChanges.length && !plan.removed.length;

/**
 * Devuelve un catálogo NUEVO con el plan aplicado (las listas recibidas no se modifican).
 * - Bajada de precio: se conserva el precio anterior para mostrar la rebaja.
 * - Retirados del origen: se excluyen de la web (no se borran datos históricos aquí).
 */
export function applySyncPlan(current: readonly Property[], incoming: readonly Property[], plan: SyncPlan): Property[] {
  const removed = new Set(plan.removed.map(matchKey));
  const prevByKey = new Map(current.map((p) => [matchKey(p), p]));
  const drops = new Map(plan.priceChanges.filter((c) => c.to < c.from).map((c) => [matchKey(c.property), c.from]));
  return incoming
    .filter((p) => !removed.has(matchKey(p)))
    .map((p) => {
      const from = drops.get(matchKey(p));
      if (from !== undefined) return { ...p, price: { ...p.price, previous: from } };
      const prev = prevByKey.get(matchKey(p));
      // Si el origen no informa de un precio anterior, se mantiene el que ya hubiera (si sigue siendo coherente)
      if (prev && p.price.previous === null && prev.price.previous !== null && prev.price.previous > p.price.current) {
        return { ...p, price: { ...p.price, previous: prev.price.previous } };
      }
      return p;
    });
}
