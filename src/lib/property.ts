import type { Dict } from '../i18n/es';
import type { Property } from '../services/catalog/types';

export const propertyPath = (p: Property) => `/inmuebles/${p.slug}`;

export function placeLabel(p: Property): string {
  const { zone, municipality } = p.location;
  if (!zone || zone === municipality) return municipality;
  return `${zone}, ${municipality}`;
}

/** Calle publicada, solo si no repite la zona ya incluida en placeLabel */
export function streetLabel(p: Property): string | null {
  const street = p.location.street?.trim();
  if (!street) return null;
  return placeLabel(p).toLowerCase().includes(street.toLowerCase()) ? null : street;
}

/** Línea de ubicación completa sin repeticiones: calle · zona, municipio · provincia */
export function locationLine(p: Property, sep = ' · '): string {
  const place = placeLabel(p);
  const province = p.location.province && !place.toLowerCase().includes(p.location.province.toLowerCase()) ? p.location.province : null;
  return [streetLabel(p), place, province].filter(Boolean).join(sep);
}

export function typeLabel(p: Property, t: Dict): string {
  return t.type[p.type] ?? p.type;
}

/** "Piso en venta en Cáceres, El Perú" */
export function propertyTitle(p: Property, t: Dict): string {
  const place = p.location.zone && p.location.zone !== p.location.municipality ? `${p.location.municipality}, ${p.location.zone}` : p.location.municipality;
  return p.operation === 'alquiler' ? t.property.titleRent(typeLabel(p, t), place) : t.property.titleSale(typeLabel(p, t), place);
}

/** Etiqueta de estado visible en tarjetas y fichas (reservado/vendido priman sobre "novedad") */
export function statusBadge(p: Property, t: Dict): { label: string; tone: 'brand' | 'dark' | 'light' } | null {
  if (p.status === 'vendido' || p.status === 'alquilado') return { label: t.status[p.status], tone: 'dark' };
  if (p.status === 'reservado') return { label: t.status.reservado, tone: 'light' };
  if (p.isNew) return { label: t.status.nuevo, tone: 'brand' };
  return null;
}

/** Hasta 3 características destacadas para la tarjeta */
export function highlights(p: Property, t: Dict): string[] {
  const out: string[] = [];
  const a = p.amenities;
  if (p.condition === 'Nuevo') out.push(t.status.nuevo === 'New' ? 'New build' : 'A estrenar');
  if (a.terrace) out.push(t.amenity.terrace);
  if (a.garage) out.push(t.amenity.garage);
  if (a.elevator) out.push(t.amenity.elevator);
  if (a.furnished) out.push(t.amenity.furnished);
  if (a.airConditioning) out.push(t.amenity.airConditioning);
  if (a.storage) out.push(t.amenity.storage);
  if (a.balcony) out.push(t.amenity.balcony);
  return out.slice(0, 3);
}
