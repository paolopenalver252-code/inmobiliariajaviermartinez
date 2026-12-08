/**
 * Normalización: convierte un registro de origen (formato intermedio neutro) en una `Property`.
 * Cualquier proveedor (catálogo local, futuro adaptador de Inmobigrama…) debe entregar
 * `SourceRecord` y pasar por aquí, de forma que la web nunca dependa del formato del proveedor.
 */
import type { PurchaseCosts } from '../../lib/mortgage';
import type {
  Amenities,
  EnergyLetter,
  EnergyRating,
  ListingStatus,
  MediaLink,
  Operation,
  Photo,
  Property,
  PropertyType,
} from './types';

/** Formato intermedio neutro. Los campos son laxos a propósito: llegan de fuentes externas. */
export interface SourceRecord {
  ref?: unknown;
  sourceId?: unknown;
  slug?: unknown;
  folder?: unknown;
  operation?: unknown;
  status?: unknown;
  isNew?: unknown;
  type?: unknown;
  province?: unknown;
  municipality?: unknown;
  zone?: unknown;
  street?: unknown;
  price?: unknown;
  previousPrice?: unknown;
  area?: unknown;
  usableArea?: unknown;
  plotArea?: unknown;
  gardenArea?: unknown;
  terraceArea?: unknown;
  garageArea?: unknown;
  bedrooms?: unknown;
  bathrooms?: unknown;
  toilets?: unknown;
  floor?: unknown;
  buildingFloors?: unknown;
  condition?: unknown;
  age?: unknown;
  communityFees?: unknown;
  ibi?: unknown;
  flags?: Partial<Record<keyof Amenities, unknown>>;
  features?: { property?: unknown; building?: unknown; extras?: unknown };
  energy?: { status?: unknown; consumption?: { letter?: unknown; value?: unknown }; emissions?: { letter?: unknown; value?: unknown } };
  documentation?: unknown;
  costs?: Partial<Record<keyof PurchaseCosts, unknown>> | null;
  description?: unknown;
  descriptionEn?: unknown;
  excerptOnly?: unknown;
  featuredOrder?: unknown;
  images?: unknown;
  photos?: unknown;
  videos?: unknown;
  virtualTours?: unknown;
  coords?: { lat?: unknown; lng?: unknown } | null;
  updatedAt?: unknown;
  sourceUrl?: unknown;
}

const OPERATIONS: Operation[] = ['venta', 'alquiler'];
const STATUSES: ListingStatus[] = ['disponible', 'reservado', 'vendido', 'alquilado'];
const TYPES: PropertyType[] = ['Piso', 'Casa', 'Chalet', 'Ático', 'Dúplex', 'Local', 'Terreno', 'Garaje', 'Otro'];
const LETTERS: EnergyLetter[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

export const str = (v: unknown): string | null => {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const s = String(v).replace(/\s+/g, ' ').trim();
  return s === '' ? null : s;
};

export const num = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string') {
    const s = v.replace(/[\s€]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    const n = Number(s);
    return s !== '' && Number.isFinite(n) ? n : null;
  }
  return null;
};

const bool = (v: unknown) => v === true || v === 'true' || v === 1 || v === '1' || v === 'si' || v === 'sí';

const strList = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter((x): x is string => !!x) : []);

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Normaliza estados escritos de distintas formas ("Vendido", "RESERVADA", "sold"…) */
export function normalizeStatus(v: unknown): ListingStatus | null {
  const s = str(v)?.toLowerCase();
  if (!s) return null;
  if (STATUSES.includes(s as ListingStatus)) return s as ListingStatus;
  if (/vendid|sold/.test(s)) return 'vendido';
  if (/reservad|reserved/.test(s)) return 'reservado';
  if (/alquilad|rented|let$/.test(s)) return 'alquilado';
  if (/disponible|available|activo|novedad/.test(s)) return 'disponible';
  return null;
}

export function normalizeOperation(v: unknown): Operation | null {
  const s = str(v)?.toLowerCase();
  if (!s) return null;
  if (OPERATIONS.includes(s as Operation)) return s as Operation;
  if (/venta|sale|compra/.test(s)) return 'venta';
  if (/alquiler|rent|arrend/.test(s)) return 'alquiler';
  return null;
}

export function normalizeType(v: unknown): PropertyType {
  const s = str(v);
  if (!s) return 'Otro';
  const hit = TYPES.find((t) => t.toLowerCase() === s.toLowerCase());
  return hit ?? 'Otro';
}

function normalizeEnergy(e: SourceRecord['energy']): EnergyRating {
  const status = str(e?.status);
  const letter = (x: unknown) => {
    const l = str(x)?.toUpperCase();
    return l && LETTERS.includes(l as EnergyLetter) ? (l as EnergyLetter) : null;
  };
  if (status === 'calificado') {
    const cl = letter(e?.consumption?.letter);
    const el = letter(e?.emissions?.letter);
    if (cl || el) {
      return {
        status: 'calificado',
        ...(cl ? { consumption: { letter: cl, value: num(e?.consumption?.value) } } : {}),
        ...(el ? { emissions: { letter: el, value: num(e?.emissions?.value) } } : {}),
      };
    }
  }
  if (status === 'en-tramite' || status === 'exento') return { status };
  return { status: 'no-indicado' };
}

function normalizeCosts(c: SourceRecord['costs']): PurchaseCosts | null {
  if (!c) return null;
  const out = {
    notary: num(c.notary),
    registry: num(c.registry),
    agency: num(c.agency),
    taxes: num(c.taxes),
    appraisal: num(c.appraisal),
  };
  if (Object.values(out).every((v) => v === null)) return null;
  return {
    notary: out.notary ?? 0,
    registry: out.registry ?? 0,
    agency: out.agency ?? 0,
    taxes: out.taxes ?? 0,
    appraisal: out.appraisal ?? 0,
  };
}

function normalizePhotos(rec: SourceRecord, folder: string): Photo[] {
  // Formato del catálogo local: [[ancho, alto], …] en orden de la galería original.
  if (Array.isArray(rec.images)) {
    return rec.images
      .map((d, i) => {
        const [w, h] = Array.isArray(d) ? d : [0, 0];
        const nn = String(i + 1).padStart(2, '0');
        return {
          src: `/images/inmuebles/${folder}/${nn}-lg.webp`,
          thumb: `/images/inmuebles/${folder}/${nn}-sm.webp`,
          width: num(w) ?? 1600,
          height: num(h) ?? 1200,
        };
      });
  }
  // Formato genérico: [{ src, thumb?, width?, height? }]
  if (Array.isArray(rec.photos)) {
    return rec.photos
      .map((p) => {
        const o = (p ?? {}) as Record<string, unknown>;
        const src = str(o.src);
        if (!src) return null;
        return { src, thumb: str(o.thumb) ?? src, width: num(o.width) ?? 1600, height: num(o.height) ?? 1200 };
      })
      .filter((p): p is Photo => !!p);
  }
  return [];
}

const links = (v: unknown): MediaLink[] =>
  Array.isArray(v)
    ? v
        .map((x) => (typeof x === 'string' ? { url: x } : { url: str((x as MediaLink)?.url) ?? '', title: str((x as MediaLink)?.title) ?? undefined }))
        .filter((l) => /^https?:\/\//.test(l.url))
    : [];

export interface NormalizeContext {
  system: Property['source']['system'];
  retrievedAt: string;
}

/** Convierte un registro de origen en `Property`. No valida reglas de negocio (ver validate.ts). */
export function normalizeRecord(rec: SourceRecord, ctx: NormalizeContext): Property {
  const ref = str(rec.ref) ?? '';
  const operation = normalizeOperation(rec.operation) ?? 'venta';
  const type = normalizeType(rec.type);
  const municipality = str(rec.municipality) ?? '';
  const zone = str(rec.zone) ?? '';
  const folder = str(rec.folder) ?? slugify(ref);
  const slug = str(rec.slug) ?? slugify(`${type}-${operation}-${municipality}-${zone}-${ref}`);
  const descEs = strList(rec.description);
  const descEn = strList(rec.descriptionEn);
  const lat = num(rec.coords?.lat);
  const lng = num(rec.coords?.lng);
  const f = rec.flags ?? {};

  return {
    id: `jm-${slugify(ref)}`,
    sourceId: str(rec.sourceId),
    ref,
    slug,
    operation,
    status: normalizeStatus(rec.status) ?? 'disponible',
    isNew: bool(rec.isNew),
    type,
    price: {
      current: num(rec.price) ?? 0,
      previous: num(rec.previousPrice),
      currency: 'EUR',
      period: operation === 'alquiler' ? 'mes' : 'total',
    },
    location: {
      province: str(rec.province) ?? '',
      municipality,
      zone,
      street: str(rec.street),
      approx: lat !== null && lng !== null ? { lat, lng } : null,
    },
    surface: {
      built: num(rec.area),
      usable: num(rec.usableArea),
      plot: num(rec.plotArea),
      garden: num(rec.gardenArea),
      terrace: num(rec.terraceArea),
      garage: num(rec.garageArea),
    },
    rooms: { bedrooms: num(rec.bedrooms), bathrooms: num(rec.bathrooms), toilets: num(rec.toilets) },
    floor: num(rec.floor),
    buildingFloors: num(rec.buildingFloors),
    condition: str(rec.condition),
    age: str(rec.age),
    communityFees: num(rec.communityFees),
    ibi: num(rec.ibi),
    amenities: {
      elevator: bool(f.elevator),
      garage: bool(f.garage),
      terrace: bool(f.terrace),
      balcony: bool(f.balcony),
      storage: bool(f.storage),
      exterior: bool(f.exterior),
      furnished: bool(f.furnished),
      airConditioning: bool(f.airConditioning),
      heating: bool(f.heating),
    },
    features: {
      property: strList(rec.features?.property),
      building: strList(rec.features?.building),
      extras: strList(rec.features?.extras),
    },
    energy: normalizeEnergy(rec.energy),
    documentation: Array.isArray(rec.documentation)
      ? rec.documentation
          .map((d) => ({ label: str((d as Record<string, unknown>)?.label) ?? '', value: str((d as Record<string, unknown>)?.value) ?? '' }))
          .filter((d) => d.label)
      : [],
    purchaseCosts: operation === 'venta' ? normalizeCosts(rec.costs) : null,
    description: { es: descEs.length ? descEs : null, en: descEn.length ? descEn : null },
    excerptOnly: bool(rec.excerptOnly),
    media: { photos: normalizePhotos(rec, folder), videos: links(rec.videos), virtualTours: links(rec.virtualTours) },
    featuredOrder: num(rec.featuredOrder),
    updatedAt: str(rec.updatedAt),
    source: { system: ctx.system, url: str(rec.sourceUrl), retrievedAt: ctx.retrievedAt },
  };
}
