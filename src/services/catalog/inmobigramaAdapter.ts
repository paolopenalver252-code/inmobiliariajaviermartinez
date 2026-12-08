/**
 * Adaptador de Inmobigrama (preparado, NO conectado).
 *
 * La web actual de Javier Marín se gestiona con Inmobigrama, pero en esta demo no se dispone de
 * acceso autorizado ni de la documentación de su exportación de datos. Por eso este adaptador:
 *  - no contiene ninguna URL, endpoint, credencial ni estructura XML/JSON propia de Inmobigrama;
 *  - recibe por configuración la dirección del export y el mapeo de campos cuando se conozcan;
 *  - lanza `IntegrationNotConfiguredError` mientras falte cualquiera de esos datos;
 *  - entrega `SourceRecord`, de modo que el resto del flujo (normalización, validación,
 *    duplicados y sincronización) es el mismo que usa el catálogo local.
 *
 * Seguridad: si el export requiere credenciales, deben vivir en un servidor intermedio (proxy),
 * nunca en el código del navegador. `feedUrl` debería apuntar a ese proxy.
 */
import type { SourceRecord } from './normalize';
import { IntegrationNotConfiguredError, ProviderError, type PropertyProvider } from './provider';

export type RawItem = Record<string, unknown>;

/** Cómo obtener cada campo del registro neutro a partir de un elemento del origen */
export type FieldSource = string | ((item: RawItem) => unknown);
export type FieldMap = Partial<Record<keyof SourceRecord, FieldSource>>;

export interface InmobigramaConfig {
  /** Dirección del export autorizado (o de un proxy propio). Desconocida en la demo. */
  feedUrl?: string;
  /** Formato del export, según la documentación que facilite Inmobigrama */
  format?: 'json' | 'xml';
  /**
   * Ruta hasta la lista de inmuebles dentro del documento: en JSON, una ruta con puntos
   * ("a.b"); en XML, el nombre del elemento que representa cada inmueble.
   */
  recordsPath?: string;
  /** Correspondencia de campos. Se completará con la documentación oficial. */
  fieldMap?: FieldMap;
}

/** Configuración leída del entorno de Vite. En la demo no hay ninguna variable definida. */
export function configFromEnv(env: Record<string, string | undefined> = import.meta.env ?? {}): InmobigramaConfig {
  const format = env.VITE_INMOBIGRAMA_FORMAT === 'xml' ? 'xml' : env.VITE_INMOBIGRAMA_FORMAT === 'json' ? 'json' : undefined;
  return {
    feedUrl: env.VITE_INMOBIGRAMA_FEED_URL || undefined,
    format,
    recordsPath: env.VITE_INMOBIGRAMA_RECORDS_PATH || undefined,
    // El mapeo de campos no puede venir del entorno: se define en código cuando se conozca el formato.
    fieldMap: undefined,
  };
}

/** Lista de lo que falta para poder activar la integración */
export function missingConfiguration(config: InmobigramaConfig): string[] {
  const missing: string[] = [];
  if (!config.feedUrl) missing.push('feedUrl');
  if (!config.format) missing.push('format');
  if (!config.recordsPath) missing.push('recordsPath');
  if (!config.fieldMap || !config.fieldMap.ref) missing.push('fieldMap');
  return missing;
}

/** Lee un valor por ruta con puntos ("a.b.0.c") */
export function getPath(obj: unknown, path: string): unknown {
  if (!path) return obj;
  return path.split('.').reduce<unknown>((acc, key) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[key] : undefined), obj);
}

/** Convierte los elementos del origen en registros neutros según el mapeo. Función pura. */
export function mapRecords(items: RawItem[], fieldMap: FieldMap): SourceRecord[] {
  const entries = Object.entries(fieldMap) as [keyof SourceRecord, FieldSource][];
  return items.map((item) => {
    const rec: Record<string, unknown> = {};
    for (const [field, source] of entries) {
      try {
        rec[field] = typeof source === 'function' ? source(item) : getPath(item, source);
      } catch {
        rec[field] = undefined; // un campo defectuoso no invalida todo el registro: lo detectará la validación
      }
    }
    return rec as SourceRecord;
  });
}

/** Conversión XML genérica (sin suponer nombres de elementos): cada hijo pasa a ser una clave */
export function xmlElementToObject(el: Element): RawItem {
  const out: RawItem = {};
  for (const attr of Array.from(el.attributes)) out[`@${attr.name}`] = attr.value;
  const children = Array.from(el.children);
  if (!children.length) return { ...out, '#text': el.textContent?.trim() ?? '' };
  for (const child of children) {
    const value = child.children.length || child.attributes.length ? xmlElementToObject(child) : (child.textContent?.trim() ?? '');
    const prev = out[child.tagName];
    out[child.tagName] = prev === undefined ? value : Array.isArray(prev) ? [...prev, value] : [prev, value];
  }
  return out;
}

export function extractItems(payload: unknown, config: Required<Pick<InmobigramaConfig, 'format' | 'recordsPath'>>): RawItem[] {
  if (config.format === 'xml') {
    if (typeof payload !== 'string') throw new ProviderError('El export XML no es texto', 'inmobigrama');
    if (typeof DOMParser === 'undefined') throw new ProviderError('No hay analizador XML disponible en este entorno', 'inmobigrama');
    const doc = new DOMParser().parseFromString(payload, 'application/xml');
    if (doc.querySelector('parsererror')) throw new ProviderError('El export XML no es válido', 'inmobigrama');
    return Array.from(doc.getElementsByTagName(config.recordsPath)).map(xmlElementToObject);
  }
  const list = getPath(payload, config.recordsPath);
  if (!Array.isArray(list)) throw new ProviderError(`No se encontró una lista de inmuebles en «${config.recordsPath}»`, 'inmobigrama');
  return list.filter((x): x is RawItem => !!x && typeof x === 'object');
}

export function createInmobigramaProvider(config: InmobigramaConfig = configFromEnv()): PropertyProvider {
  return {
    id: 'inmobigrama',
    label: 'Inmobigrama',
    async fetchRecords(signal) {
      const missing = missingConfiguration(config);
      if (missing.length) {
        throw new IntegrationNotConfiguredError('Inmobigrama', `falta ${missing.join(', ')}. Se necesita acceso autorizado y la documentación del export.`);
      }
      let res: Response;
      try {
        res = await fetch(config.feedUrl!, { signal, headers: { Accept: config.format === 'xml' ? 'application/xml' : 'application/json' } });
      } catch (e) {
        throw new ProviderError('No se pudo contactar con el origen de datos', 'inmobigrama', e);
      }
      if (!res.ok) throw new ProviderError(`El origen respondió con el estado ${res.status}`, 'inmobigrama');
      const payload = config.format === 'xml' ? await res.text() : await res.json();
      const items = extractItems(payload, { format: config.format!, recordsPath: config.recordsPath! });
      return mapRecords(items, config.fieldMap!);
    },
  };
}
