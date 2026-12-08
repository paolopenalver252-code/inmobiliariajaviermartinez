import { composeMessage } from './messages';
import { cleanPhone, isValidEmail, isValidPhone } from './validation';

/**
 * Lógica pura del formulario de valoración (sin React), para poder probarla de forma aislada.
 * No calcula ningún valor de la vivienda: solo recoge y valida los datos que Javier necesita.
 */

export type YesNo = '' | 'si' | 'no';
export type ContactPreference = '' | 'phone' | 'whatsapp' | 'email';

export interface ValuationData {
  // Paso 1 · Inmueble
  province: string;
  municipality: string;
  zone: string;
  address: string;
  type: string;
  // Paso 2 · Características
  area: string;
  bedrooms: string;
  bathrooms: string;
  condition: string;
  elevator: YesNo;
  garage: YesNo;
  terrace: YesNo;
  additional: string;
  // Paso 3 · Contacto
  name: string;
  phone: string;
  email: string;
  preference: ContactPreference;
  privacy: boolean;
}

export const EMPTY_VALUATION: ValuationData = {
  province: 'Cáceres',
  municipality: '',
  zone: '',
  address: '',
  type: '',
  area: '',
  bedrooms: '',
  bathrooms: '',
  condition: '',
  elevator: '',
  garage: '',
  terrace: '',
  additional: '',
  name: '',
  phone: '',
  email: '',
  preference: '',
  privacy: false,
};

export type ValuationField = keyof ValuationData;
export type ValuationError = 'required' | 'invalidArea' | 'invalidCount' | 'invalidPhone' | 'invalidEmail' | 'acceptPrivacy';
export type ValuationErrors = Partial<Record<ValuationField, ValuationError>>;

export const STEP_FIELDS: ValuationField[][] = [
  ['province', 'municipality', 'zone', 'address', 'type'],
  ['area', 'bedrooms', 'bathrooms', 'condition', 'elevator', 'garage', 'terrace', 'additional'],
  ['name', 'phone', 'email', 'preference', 'privacy'],
];
export const STEP_COUNT = STEP_FIELDS.length;

/** Convierte un texto numérico ("1.250", "90,5") en número, o null si no es válido */
export function parseAmount(v: string): number | null {
  const s = v.trim().replace(/\s/g, '');
  if (!s) return null;
  // "1.250" → 1250 ; "90,5" → 90.5
  const normalized = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function validateCount(v: string): ValuationError | undefined {
  if (!v.trim()) return undefined;
  const n = parseAmount(v);
  if (n === null || !Number.isInteger(n) || n < 0 || n > 20) return 'invalidCount';
  return undefined;
}

export function validateStep(step: number, d: ValuationData): ValuationErrors {
  const e: ValuationErrors = {};
  if (step === 0) {
    if (!d.province.trim()) e.province = 'required';
    if (!d.municipality.trim()) e.municipality = 'required';
    if (!d.type) e.type = 'required';
  } else if (step === 1) {
    const area = parseAmount(d.area);
    if (!d.area.trim()) e.area = 'required';
    else if (area === null || area < 10 || area > 10000) e.area = 'invalidArea';
    const b = validateCount(d.bedrooms);
    if (b) e.bedrooms = b;
    const ba = validateCount(d.bathrooms);
    if (ba) e.bathrooms = ba;
  } else if (step === 2) {
    if (!d.name.trim()) e.name = 'required';
    if (!cleanPhone(d.phone)) e.phone = 'required';
    else if (!isValidPhone(d.phone)) e.phone = 'invalidPhone';
    if (!d.email.trim()) e.email = 'required';
    else if (!isValidEmail(d.email)) e.email = 'invalidEmail';
    if (!d.preference) e.preference = 'required';
    if (!d.privacy) e.privacy = 'acceptPrivacy';
  }
  return e;
}

/** Primer paso con errores, o -1 si todo es válido */
export function firstInvalidStep(d: ValuationData): number {
  for (let i = 0; i < STEP_COUNT; i++) if (Object.keys(validateStep(i, d)).length) return i;
  return -1;
}

export const hasErrors = (e: ValuationErrors) => Object.keys(e).length > 0;

export interface SummaryLabels {
  intro: string;
  steps: string[];
  fields: Record<Exclude<ValuationField, 'privacy'>, string>;
  yes: string;
  no: string;
  preferences: Record<string, string>;
  m2: string;
}

/** Texto plano de la solicitud para enviarlo por WhatsApp o correo (el usuario decide el envío) */
export function valuationMessage(d: ValuationData, l: SummaryLabels): string {
  const yn = (v: YesNo) => (v === 'si' ? l.yes : v === 'no' ? l.no : '');
  const f = l.fields;
  const area = parseAmount(d.area);
  return composeMessage(l.intro, [
    { title: l.steps[0], rows: [[f.type, d.type], [f.province, d.province], [f.municipality, d.municipality], [f.zone, d.zone], [f.address, d.address]] },
    {
      title: l.steps[1],
      rows: [
        [f.area, area !== null ? `${area} ${l.m2}` : ''],
        [f.bedrooms, d.bedrooms],
        [f.bathrooms, d.bathrooms],
        [f.condition, d.condition],
        [f.elevator, yn(d.elevator)],
        [f.garage, yn(d.garage)],
        [f.terrace, yn(d.terrace)],
        [f.additional, d.additional],
      ],
    },
    { title: l.steps[2], rows: [[f.name, d.name], [f.phone, d.phone], [f.email, d.email], [f.preference, l.preferences[d.preference] ?? '']] },
  ]);
}
