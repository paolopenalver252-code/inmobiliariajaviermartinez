/**
 * Modelo de dominio del catálogo inmobiliario.
 *
 * Es independiente de la fuente de datos: la demo se alimenta del catálogo recopilado de la web
 * original y, en el futuro, un adaptador autorizado (p. ej. Inmobigrama vía XML o API) deberá
 * producir exactamente esta misma estructura a través de `normalizeRecord`.
 */
import type { PurchaseCosts } from '../../lib/mortgage';

export type Operation = 'venta' | 'alquiler';
export type ListingStatus = 'disponible' | 'reservado' | 'vendido' | 'alquilado';
export type PropertyType = 'Piso' | 'Casa' | 'Chalet' | 'Ático' | 'Dúplex' | 'Local' | 'Terreno' | 'Garaje' | 'Otro';
export type Lang = 'es' | 'en';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Photo {
  /** Ruta de la versión grande (≈1600 px) */
  src: string;
  /** Ruta de la versión reducida (≈760 px) para tarjetas y miniaturas */
  thumb: string;
  width: number;
  height: number;
}

export interface MediaLink {
  url: string;
  title?: string;
}

export type EnergyLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface EnergyRating {
  status: 'calificado' | 'en-tramite' | 'exento' | 'no-indicado';
  consumption?: { letter: EnergyLetter; value: number | null };
  emissions?: { letter: EnergyLetter; value: number | null };
}

export interface Amenities {
  elevator: boolean;
  garage: boolean;
  terrace: boolean;
  balcony: boolean;
  storage: boolean;
  exterior: boolean;
  furnished: boolean;
  airConditioning: boolean;
  heating: boolean;
}

export type AmenityKey = keyof Amenities;

export interface Property {
  /** Identificador interno estable (independiente de la fuente) */
  id: string;
  /** Identificador en el sistema de origen (en la web actual, el número de la URL de la ficha) */
  sourceId: string | null;
  /** Referencia comercial publicada (p. ej. "139-jm") */
  ref: string;
  slug: string;
  operation: Operation;
  status: ListingStatus;
  isNew: boolean;
  type: PropertyType;

  price: {
    current: number;
    /** Precio anterior, solo si la fuente lo publica (rebajas) */
    previous: number | null;
    currency: 'EUR';
    /** En alquiler, importe mensual */
    period: 'total' | 'mes';
  };

  location: {
    province: string;
    municipality: string;
    zone: string;
    /** Calle publicada en la ficha original (nunca se muestra el número si no se publicó) */
    street: string | null;
    /** Posición aproximada publicada por la web original ("aproximada por deseo del anunciante") */
    approx: Coordinates | null;
  };

  surface: {
    built: number | null;
    usable: number | null;
    plot: number | null;
    garden: number | null;
    terrace: number | null;
    garage: number | null;
  };
  rooms: { bedrooms: number | null; bathrooms: number | null; toilets: number | null };
  floor: number | null;
  buildingFloors: number | null;
  condition: string | null;
  age: string | null;
  communityFees: number | null;
  ibi: number | null;

  amenities: Amenities;
  /** Características tal como aparecen en la ficha original, agrupadas */
  features: { property: string[]; building: string[]; extras: string[] };
  energy: EnergyRating;
  documentation: { label: string; value: string }[];
  /** Gastos de compra publicados en la ficha original (solo venta) */
  purchaseCosts: PurchaseCosts | null;

  /** Descripción por idioma. `null` si no existe traducción en la fuente. */
  description: Record<Lang, string[] | null>;
  /** La fuente solo conserva un extracto (ficha original retirada) */
  excerptOnly: boolean;

  media: { photos: Photo[]; videos: MediaLink[]; virtualTours: MediaLink[] };

  featuredOrder: number | null;
  /** Fecha de última actualización en la fuente (ISO), si se conoce */
  updatedAt: string | null;
  source: { system: 'web-original' | 'inmobigrama' | 'test'; url: string | null; retrievedAt: string };
}

/** Problema detectado al validar un registro de origen */
export interface ValidationIssue {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface CatalogLoadResult {
  properties: Property[];
  rejected: { id: string; issues: ValidationIssue[] }[];
  warnings: { id: string; issues: ValidationIssue[] }[];
  duplicates: string[];
  source: string;
  loadedAt: string;
}
