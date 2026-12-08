import type { AmenityKey, Operation, Property } from '../services/catalog/types';

export interface SearchFilters {
  operation: Operation | null;
  province: string;
  municipality: string;
  zone: string;
  type: string;
  priceMin: number | null;
  priceMax: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  areaMin: number | null;
  areaMax: number | null;
  condition: string;
  amenities: AmenityKey[];
  ref: string;
}

export type SortKey = 'relevancia' | 'precio-asc' | 'precio-desc' | 'superficie-desc' | 'superficie-asc' | 'recientes';
export const SORT_KEYS: SortKey[] = ['relevancia', 'precio-asc', 'precio-desc', 'superficie-desc', 'superficie-asc', 'recientes'];

export const EMPTY_FILTERS: SearchFilters = {
  operation: null,
  province: '',
  municipality: '',
  zone: '',
  type: '',
  priceMin: null,
  priceMax: null,
  bedrooms: null,
  bathrooms: null,
  areaMin: null,
  areaMax: null,
  condition: '',
  amenities: [],
  ref: '',
};

/** Claves de la URL (en español, legibles) para cada comodidad */
export const AMENITY_PARAM: Record<AmenityKey, string> = {
  elevator: 'ascensor',
  garage: 'garaje',
  terrace: 'terraza',
  balcony: 'balcon',
  storage: 'trastero',
  exterior: 'exterior',
  furnished: 'amueblado',
  airConditioning: 'aire-acondicionado',
  heating: 'calefaccion',
};
export const AMENITY_KEYS = Object.keys(AMENITY_PARAM) as AmenityKey[];
const PARAM_TO_AMENITY = Object.fromEntries(Object.entries(AMENITY_PARAM).map(([k, v]) => [v, k])) as Record<string, AmenityKey>;

const P = {
  operation: 'operacion',
  province: 'provincia',
  municipality: 'municipio',
  zone: 'zona',
  type: 'tipo',
  priceMin: 'precio_min',
  priceMax: 'precio_max',
  bedrooms: 'habitaciones',
  bathrooms: 'banos',
  areaMin: 'superficie_min',
  areaMax: 'superficie_max',
  condition: 'estado',
  amenities: 'extras',
  ref: 'ref',
} as const;

const intParam = (v: string | null): number | null => {
  if (v === null || v.trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
};

export function filtersFromParams(params: URLSearchParams, fixedOperation?: Operation): SearchFilters {
  const op = params.get(P.operation);
  return {
    operation: fixedOperation ?? (op === 'venta' || op === 'alquiler' ? op : null),
    province: params.get(P.province) ?? '',
    municipality: params.get(P.municipality) ?? '',
    zone: params.get(P.zone) ?? '',
    type: params.get(P.type) ?? '',
    priceMin: intParam(params.get(P.priceMin)),
    priceMax: intParam(params.get(P.priceMax)),
    bedrooms: intParam(params.get(P.bedrooms)),
    bathrooms: intParam(params.get(P.bathrooms)),
    areaMin: intParam(params.get(P.areaMin)),
    areaMax: intParam(params.get(P.areaMax)),
    condition: params.get(P.condition) ?? '',
    amenities: (params.get(P.amenities) ?? '')
      .split(',')
      .map((s) => PARAM_TO_AMENITY[s.trim()])
      .filter((x): x is AmenityKey => !!x),
    ref: params.get(P.ref) ?? '',
  };
}

/** Serializa filtros a parámetros de URL. Omite los vacíos; la operación se omite si la fija la ruta. */
export function filtersToParams(f: SearchFilters, opts: { omitOperation?: boolean } = {}): URLSearchParams {
  const p = new URLSearchParams();
  if (f.operation && !opts.omitOperation) p.set(P.operation, f.operation);
  const s = (k: keyof typeof P, v: string | number | null) => {
    if (v !== null && v !== '') p.set(P[k], String(v));
  };
  s('province', f.province);
  s('municipality', f.municipality);
  s('zone', f.zone);
  s('type', f.type);
  s('priceMin', f.priceMin);
  s('priceMax', f.priceMax);
  s('bedrooms', f.bedrooms);
  s('bathrooms', f.bathrooms);
  s('areaMin', f.areaMin);
  s('areaMax', f.areaMax);
  s('condition', f.condition);
  if (f.amenities.length) p.set(P.amenities, f.amenities.map((a) => AMENITY_PARAM[a]).join(','));
  s('ref', f.ref.trim());
  return p;
}

const eq = (a: string, b: string) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0;
const normRef = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function matchesFilters(p: Property, f: SearchFilters): boolean {
  if (f.operation && p.operation !== f.operation) return false;
  if (f.province && !eq(p.location.province, f.province)) return false;
  if (f.municipality && !eq(p.location.municipality, f.municipality)) return false;
  if (f.zone && !eq(p.location.zone, f.zone)) return false;
  if (f.type && !eq(p.type, f.type)) return false;
  if (f.priceMin !== null && p.price.current < f.priceMin) return false;
  if (f.priceMax !== null && p.price.current > f.priceMax) return false;
  if (f.bedrooms !== null && (p.rooms.bedrooms ?? 0) < f.bedrooms) return false;
  if (f.bathrooms !== null && (p.rooms.bathrooms ?? 0) < f.bathrooms) return false;
  if (f.areaMin !== null && (p.surface.built ?? 0) < f.areaMin) return false;
  if (f.areaMax !== null && (p.surface.built ?? Infinity) > f.areaMax) return false;
  if (f.condition && !eq(p.condition ?? '', f.condition)) return false;
  for (const a of f.amenities) if (!p.amenities[a]) return false;
  if (f.ref.trim() && !normRef(p.ref).includes(normRef(f.ref))) return false;
  return true;
}

export function sortProperties(list: Property[], sort: SortKey): Property[] {
  const arr = [...list];
  const area = (p: Property) => p.surface.built ?? 0;
  const recency = (p: Property) => Number(p.sourceId ?? p.ref.match(/\d+/)?.[0] ?? 0);
  switch (sort) {
    case 'precio-asc':
      return arr.sort((a, b) => a.price.current - b.price.current);
    case 'precio-desc':
      return arr.sort((a, b) => b.price.current - a.price.current);
    case 'superficie-desc':
      return arr.sort((a, b) => area(b) - area(a));
    case 'superficie-asc':
      return arr.sort((a, b) => area(a) - area(b));
    case 'recientes':
      // La fuente no publica fecha de alta; la numeración de la ficha refleja el orden de publicación.
      return arr.sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '') || recency(b) - recency(a));
    default:
      return arr.sort((a, b) => {
        if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
        if (a.status !== b.status) return a.status === 'disponible' ? -1 : 1;
        return (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99);
      });
  }
}

export function searchProperties(list: Property[], f: SearchFilters, sort: SortKey = 'relevancia'): Property[] {
  return sortProperties(list.filter((p) => matchesFilters(p, f)), sort);
}

/** Número de filtros activos (sin contar la operación) */
export function activeFilterCount(f: SearchFilters): number {
  let n = 0;
  for (const k of ['province', 'municipality', 'zone', 'type', 'condition', 'ref'] as const) if (f[k]) n++;
  for (const k of ['priceMin', 'priceMax', 'bedrooms', 'bathrooms', 'areaMin', 'areaMax'] as const) if (f[k] !== null) n++;
  return n + f.amenities.length;
}

/** Al cambiar un filtro "padre" se limpian los dependientes (provincia → municipio → zona) */
export function updateFilter<K extends keyof SearchFilters>(f: SearchFilters, key: K, value: SearchFilters[K]): SearchFilters {
  const next = { ...f, [key]: value };
  if (key === 'province') {
    next.municipality = '';
    next.zone = '';
  }
  if (key === 'municipality') next.zone = '';
  if (key === 'operation') {
    next.priceMin = null;
    next.priceMax = null;
  }
  return next;
}

export const PRICE_STEPS: Record<Operation, number[]> = {
  venta: [30000, 50000, 75000, 100000, 125000, 150000, 175000, 200000, 250000, 300000, 400000, 500000],
  alquiler: [300, 400, 500, 600, 700, 800, 1000, 1200, 1500],
};
export const AREA_STEPS = [50, 60, 70, 80, 90, 100, 120, 150, 200, 300, 500];
