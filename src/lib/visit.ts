import { composeMessage } from './messages';
import { cleanPhone, isValidEmail, isValidPhone } from './validation';

/**
 * Lógica pura de la solicitud de visita (sin React).
 * No consulta ninguna agenda: el día y la hora son preferencias que Javier debe confirmar.
 */

/** Días hacia delante que se pueden elegir en el calendario */
export const VISIT_HORIZON_DAYS = 90;
/** Antelación mínima (minutos) para elegir una hora del mismo día */
export const MIN_NOTICE_MINUTES = 60;
/** Horas preferidas que puede indicar el usuario (cada 30 min). No representan disponibilidad real. */
export const VISIT_SLOTS: string[] = Array.from({ length: 23 }, (_, i) => {
  const m = 9 * 60 + i * 30;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
});
/** Las horas a partir de esta se agrupan como «tarde» */
export const AFTERNOON_FROM = '14:00';

const pad = (n: number) => String(n).padStart(2, '0');

/** Fecha local en formato AAAA-MM-DD (sin desfases de zona horaria) */
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function fromISODate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return toISODate(d) === iso ? d : null;
}

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const lastSelectableDay = (now: Date) => toISODate(addDays(now, VISIT_HORIZON_DAYS));

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Horas que aún pueden elegirse para ese día (vacío si el día ya pasó o queda fuera del horizonte) */
export function selectableSlots(iso: string, now: Date): string[] {
  const today = toISODate(now);
  if (!fromISODate(iso) || iso < today || iso > lastSelectableDay(now)) return [];
  if (iso > today) return VISIT_SLOTS;
  const limit = now.getHours() * 60 + now.getMinutes() + MIN_NOTICE_MINUTES;
  return VISIT_SLOTS.filter((s) => minutes(s) >= limit);
}

export const isSelectableDay = (iso: string, now: Date) => selectableSlots(iso, now).length > 0;

/** Semanas (lunes a domingo) de un mes; los huecos fuera del mes son null */
export function monthMatrix(year: number, month: number): (string | null)[][] {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // lunes = 0
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => toISODate(new Date(year, month, i + 1)))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

export interface VisitData {
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  privacy: boolean;
}

export const EMPTY_VISIT: VisitData = { date: '', time: '', name: '', phone: '', email: '', notes: '', privacy: false };

export type VisitField = keyof VisitData;
export type VisitError = 'required' | 'pastDate' | 'unavailableTime' | 'fullName' | 'invalidPhone' | 'invalidEmail' | 'acceptPrivacy';
export type VisitErrors = Partial<Record<VisitField, VisitError>>;
/** Orden de los campos en el formulario (para llevar el foco al primer error) */
export const VISIT_FIELDS: VisitField[] = ['date', 'time', 'name', 'phone', 'email', 'notes', 'privacy'];

export function validateVisit(d: VisitData, now: Date): VisitErrors {
  const e: VisitErrors = {};
  if (!d.date) e.date = 'required';
  else if (!isSelectableDay(d.date, now)) e.date = 'pastDate';
  if (!d.time) e.time = 'required';
  else if (d.date && !e.date && !selectableSlots(d.date, now).includes(d.time)) e.time = 'unavailableTime';
  const name = d.name.trim();
  if (!name) e.name = 'required';
  else if (name.split(/\s+/).filter((w) => w.length > 1).length < 2) e.name = 'fullName';
  if (!cleanPhone(d.phone)) e.phone = 'required';
  else if (!isValidPhone(d.phone)) e.phone = 'invalidPhone';
  if (d.email.trim() && !isValidEmail(d.email)) e.email = 'invalidEmail';
  if (!d.privacy) e.privacy = 'acceptPrivacy';
  return e;
}

/** «jueves, 10 de diciembre de 2026» / «Thursday, 10 December 2026» */
export function formatVisitDate(iso: string, lang: 'es' | 'en'): string {
  const d = fromISODate(iso);
  if (!d) return iso;
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

export interface VisitMessageLabels {
  intro: (a: { title: string; ref: string; date: string; time: string; name: string }) => string;
  phone: string;
  email: string;
  notes: string;
  price: string;
  link: string;
  outro: string;
}

/** Mensaje de WhatsApp con toda la información de la solicitud */
export function visitMessage(
  d: VisitData,
  p: { title: string; ref: string; price: string; url?: string },
  l: VisitMessageLabels,
  lang: 'es' | 'en',
): string {
  const intro = l.intro({ title: p.title, ref: p.ref, date: formatVisitDate(d.date, lang), time: d.time, name: d.name.trim() });
  return composeMessage(
    intro,
    [
      { rows: [[l.phone, d.phone], [l.email, d.email], [l.notes, d.notes]] },
      { rows: [[l.price, p.price], [l.link, p.url]] },
    ],
    l.outro,
  );
}
