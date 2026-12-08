import { composeMessage } from './messages';
import type { SearchFilters } from './search';
import { cleanPhone, isValidEmail, isValidPhone } from './validation';
import { parseAmount, type ContactPreference } from './valuation';

/**
 * Lógica pura del formulario de Personal Shopper Inmobiliario (sin React).
 * Solo recoge y valida la búsqueda: no la envía a ningún CRM ni promete resultados.
 */

export type BuyerKind = 'particular' | 'empresa';
export type Financing = '' | 'si' | 'no' | 'nose';
export type Timeframe = '' | 'lt3' | '3-6' | '6-12' | 'gt12' | 'open';
/** Importancia de un equipamiento; vacío = sin indicar */
export type Need = '' | 'imprescindible' | 'preferible' | 'indiferente';
export const NEED_KEYS = ['garage', 'elevator', 'terrace', 'garden'] as const;
export type NeedKey = (typeof NEED_KEYS)[number];

export interface ShopperData {
  // Paso 1 · Ubicación y operación
  buyer: BuyerKind;
  province: string;
  municipality: string;
  zones: string;
  type: string;
  // Paso 2 · Presupuesto
  budgetMin: string;
  budgetMax: string;
  financing: Financing;
  timeframe: Timeframe;
  // Paso 3 · Características
  bedrooms: string;
  bathrooms: string;
  areaMin: string;
  garage: Need;
  elevator: Need;
  terrace: Need;
  garden: Need;
  condition: string;
  mustHave: string;
  notes: string;
  // Paso 4 · Contacto
  name: string;
  phone: string;
  email: string;
  preference: ContactPreference;
  privacy: boolean;
}

export const EMPTY_SHOPPER: ShopperData = {
  buyer: 'particular',
  province: 'Cáceres',
  municipality: '',
  zones: '',
  type: '',
  budgetMin: '',
  budgetMax: '',
  financing: '',
  timeframe: '',
  bedrooms: '',
  bathrooms: '',
  areaMin: '',
  garage: '',
  elevator: '',
  terrace: '',
  garden: '',
  condition: '',
  mustHave: '',
  notes: '',
  name: '',
  phone: '',
  email: '',
  preference: '',
  privacy: false,
};

export type ShopperField = keyof ShopperData;
export type ShopperError =
  | 'required'
  | 'invalidBudget'
  | 'budgetOrder'
  | 'invalidArea'
  | 'invalidCount'
  | 'invalidPhone'
  | 'invalidEmail'
  | 'acceptPrivacy';
export type ShopperErrors = Partial<Record<ShopperField, ShopperError>>;

export const SHOPPER_STEP_FIELDS: ShopperField[][] = [
  ['buyer', 'province', 'municipality', 'zones', 'type'],
  ['budgetMin', 'budgetMax', 'financing', 'timeframe'],
  ['bedrooms', 'bathrooms', 'areaMin', 'garage', 'elevator', 'terrace', 'garden', 'condition', 'mustHave', 'notes'],
  ['name', 'phone', 'email', 'preference', 'privacy'],
];
export const SHOPPER_STEP_COUNT = SHOPPER_STEP_FIELDS.length;

const budget = (v: string) => {
  const n = parseAmount(v.replace(/€/g, ''));
  return n !== null && n >= 1000 && n <= 50_000_000 ? n : null;
};

function count(v: string): ShopperError | undefined {
  if (!v.trim()) return undefined;
  const n = parseAmount(v);
  return n === null || !Number.isInteger(n) || n < 0 || n > 20 ? 'invalidCount' : undefined;
}

export function validateShopperStep(step: number, d: ShopperData): ShopperErrors {
  const e: ShopperErrors = {};
  if (step === 0) {
    if (!d.province.trim()) e.province = 'required';
    if (!d.municipality.trim()) e.municipality = 'required';
    if (!d.type) e.type = 'required';
  } else if (step === 1) {
    const min = budget(d.budgetMin);
    const max = budget(d.budgetMax);
    if (d.budgetMin.trim() && min === null) e.budgetMin = 'invalidBudget';
    if (!d.budgetMax.trim()) e.budgetMax = 'required';
    else if (max === null) e.budgetMax = 'invalidBudget';
    else if (min !== null && min > max) e.budgetMin = 'budgetOrder';
    if (!d.financing) e.financing = 'required';
  } else if (step === 2) {
    const b = count(d.bedrooms);
    if (b) e.bedrooms = b;
    const ba = count(d.bathrooms);
    if (ba) e.bathrooms = ba;
    if (d.areaMin.trim()) {
      const a = parseAmount(d.areaMin);
      if (a === null || a < 10 || a > 10000) e.areaMin = 'invalidArea';
    }
  } else if (step === 3) {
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

/** Normaliza un importe escrito por el usuario («150.000», «150000 €») para mostrarlo */
export const budgetValue = budget;

/** Condiciones del buscador que equivalen a las opciones del formulario */
const CONDITION_FROM_FILTER: Record<string, number> = { Nuevo: 0, 'Buen estado': 1, 'Para reformar': 2 };

/**
 * Traslada los filtros de una búsqueda sin resultados al formulario.
 * Los precios de alquiler no se usan como presupuesto de compra.
 */
export function shopperFromFilters(f: SearchFilters, conditionLabels: string[], conditionLabel: (c: string) => string): Partial<ShopperData> {
  const out: Partial<ShopperData> = {};
  if (f.province) out.province = f.province;
  if (f.municipality) out.municipality = f.municipality;
  if (f.zone) out.zones = f.zone;
  // El catálogo compara el tipo sin distinguir mayúsculas («casa» en la URL); el formulario usa «Casa»
  if (f.type) out.type = f.type.charAt(0).toLocaleUpperCase('es') + f.type.slice(1).toLocaleLowerCase('es');
  if (f.operation !== 'alquiler') {
    if (f.priceMin !== null) out.budgetMin = String(f.priceMin);
    if (f.priceMax !== null) out.budgetMax = String(f.priceMax);
  }
  if (f.bedrooms !== null) out.bedrooms = String(f.bedrooms);
  if (f.bathrooms !== null) out.bathrooms = String(f.bathrooms);
  if (f.areaMin !== null) out.areaMin = String(f.areaMin);
  const must: string[] = [];
  if (f.condition) {
    const i = CONDITION_FROM_FILTER[f.condition];
    if (i !== undefined && conditionLabels[i]) out.condition = conditionLabels[i];
    else must.push(conditionLabel(f.condition));
  }
  for (const a of f.amenities) {
    if (a === 'garage' || a === 'elevator' || a === 'terrace') out[a] = 'imprescindible';
  }
  if (must.length) out.mustHave = must.join(', ');
  return out;
}

export interface ShopperLabels {
  intro: string;
  steps: string[];
  fields: Record<Exclude<ShopperField, 'privacy'>, string>;
  buyers: Record<BuyerKind, string>;
  financing: Record<Exclude<Financing, ''>, string>;
  timeframes: Record<Exclude<Timeframe, ''>, string>;
  needs: Record<Exclude<Need, ''>, string>;
  preferences: Record<string, string>;
  type: (t: string) => string;
  euro: (n: number) => string;
  m2: string;
  /** «3 o más» para mínimos de habitaciones y baños */
  plus?: (v: string) => string;
}

/** Filas del resumen por paso: la misma fuente alimenta la pantalla y el mensaje */
export function shopperSummary(d: ShopperData, l: ShopperLabels): { step: number; title: string; rows: [string, string][] }[] {
  const f = l.fields;
  const euro = (v: string) => {
    const n = budgetValue(v);
    return n !== null ? l.euro(n) : '';
  };
  const area = parseAmount(d.areaMin);
  const need = (n: Need) => (n ? l.needs[n] : '');
  const atLeast = (v: string) => (v.trim() && l.plus ? l.plus(v.trim()) : v.trim());
  // «Presupuesto máximo (€)» → «Presupuesto máximo»: el valor ya lleva la unidad
  const noUnit = (label: string) => label.replace(/\s*\((?:€|m²)\)\s*$/, '');
  const rows: [string, string][][] = [
    [
      [f.buyer, l.buyers[d.buyer]],
      [f.province, d.province],
      [f.municipality, d.municipality],
      [f.zones, d.zones],
      [f.type, d.type ? l.type(d.type) : ''],
    ],
    [
      [noUnit(f.budgetMin), euro(d.budgetMin)],
      [noUnit(f.budgetMax), euro(d.budgetMax)],
      [f.financing, d.financing ? l.financing[d.financing] : ''],
      [f.timeframe, d.timeframe ? l.timeframes[d.timeframe] : ''],
    ],
    [
      [f.bedrooms, atLeast(d.bedrooms)],
      [f.bathrooms, atLeast(d.bathrooms)],
      [noUnit(f.areaMin), area !== null && d.areaMin.trim() ? `${area} ${l.m2}` : ''],
      [f.garage, need(d.garage)],
      [f.elevator, need(d.elevator)],
      [f.terrace, need(d.terrace)],
      [f.garden, need(d.garden)],
      [f.condition, d.condition],
      [f.mustHave, d.mustHave.trim()],
      [f.notes, d.notes.trim()],
    ],
    [
      [f.name, d.name.trim()],
      [f.phone, d.phone.trim()],
      [f.email, d.email.trim()],
      [f.preference, d.preference ? (l.preferences[d.preference] ?? '') : ''],
    ],
  ];
  return rows.map((r, i) => ({ step: i, title: l.steps[i], rows: r }));
}

export const shopperMessage = (d: ShopperData, l: ShopperLabels) => composeMessage(l.intro, shopperSummary(d, l));
