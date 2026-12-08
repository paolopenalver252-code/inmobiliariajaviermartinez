import type { Property, ValidationIssue } from './types';

/** Reglas de negocio mínimas para publicar un inmueble. Los errores impiden publicarlo; los avisos no. */
export function validateProperty(p: Property): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const err = (field: string, message: string) => issues.push({ field, message, severity: 'error' });
  const warn = (field: string, message: string) => issues.push({ field, message, severity: 'warning' });

  if (!p.ref) err('ref', 'Falta la referencia del inmueble');
  if (!p.slug) err('slug', 'No se pudo generar la URL del inmueble');
  if (!(p.price.current > 0)) err('price', 'Precio ausente o no válido');
  if (!p.location.municipality) err('location.municipality', 'Falta el municipio');
  if (!p.location.province) warn('location.province', 'Falta la provincia');
  if (!p.location.zone) warn('location.zone', 'Falta la zona o barrio');
  if (p.type === 'Otro') warn('type', 'Tipo de inmueble no reconocido');
  if (p.media.photos.length === 0) warn('media.photos', 'El inmueble no tiene fotografías');
  if (!p.description.es) warn('description.es', 'El inmueble no tiene descripción');
  if (p.surface.built !== null && p.surface.built <= 0) err('surface.built', 'Superficie no válida');
  for (const k of ['bedrooms', 'bathrooms', 'toilets'] as const) {
    const v = p.rooms[k];
    if (v !== null && (v < 0 || !Number.isInteger(v))) err(`rooms.${k}`, 'Valor no válido');
  }
  if (p.price.previous !== null && p.price.previous <= p.price.current) {
    warn('price.previous', 'El precio anterior no es superior al actual; se ignorará la rebaja');
  }
  const c = p.location.approx;
  if (c && (Math.abs(c.lat) > 90 || Math.abs(c.lng) > 180)) err('location.approx', 'Coordenadas fuera de rango');
  if (p.operation === 'alquiler' && p.purchaseCosts) warn('purchaseCosts', 'Gastos de compra en un inmueble de alquiler');
  return issues;
}

/**
 * Detecta duplicados por referencia comercial o por identificador de origen.
 * Conserva el primero (o el más reciente si ambos tienen fecha de actualización).
 */
export function dedupe(list: Property[]): { unique: Property[]; duplicates: string[] } {
  const byKey = new Map<string, Property>();
  const duplicates: string[] = [];
  const keyOf = (p: Property) => p.ref.trim().toLowerCase();
  const bySource = new Map<string, string>();
  for (const p of list) {
    let key = keyOf(p);
    const srcKey = p.sourceId ? `${p.source.system}:${p.sourceId}` : null;
    if (srcKey && bySource.has(srcKey)) key = bySource.get(srcKey)!;
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, p);
      if (srcKey) bySource.set(srcKey, key);
      continue;
    }
    duplicates.push(p.ref);
    if (p.updatedAt && prev.updatedAt && p.updatedAt > prev.updatedAt) byKey.set(key, p);
  }
  return { unique: [...byKey.values()], duplicates };
}
