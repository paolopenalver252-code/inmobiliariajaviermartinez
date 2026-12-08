import { CalendarCheck, ChevronLeft, ChevronRight, Clock, Info, Pencil } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { whatsappUrl } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { formatPrice } from '../../lib/format';
import { propertyTitle } from '../../lib/property';
import {
  AFTERNOON_FROM,
  EMPTY_VISIT,
  VISIT_FIELDS,
  VISIT_SLOTS,
  addDays,
  formatVisitDate,
  fromISODate,
  isSelectableDay,
  lastSelectableDay,
  monthMatrix,
  selectableSlots,
  toISODate,
  validateVisit,
  visitMessage,
  type VisitData,
  type VisitError,
  type VisitErrors,
} from '../../lib/visit';
import type { Property } from '../../services/catalog/types';
import { Field, PrivacyCheck } from '../forms/ContactForm';
import { Choice, focusFirstError } from '../forms/Wizard';
import { WhatsappIcon } from '../ui/Button';
import { Drawer } from '../ui/Drawer';

const EASE = [0.16, 1, 0.3, 1] as const;
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

/** Calendario mensual accesible (rejilla con navegación por flechas). No refleja disponibilidad real. */
function VisitCalendar({ value, onSelect, now, invalid, describedBy }: { value: string; onSelect: (iso: string) => void; now: Date; invalid?: boolean; describedBy?: string }) {
  const { t, lang } = useI18n();
  const labelId = useId();
  const today = toISODate(now);
  const last = fromISODate(lastSelectableDay(now))!;
  const firstFree = isSelectableDay(today, now) ? today : toISODate(addDays(now, 1));
  const start = fromISODate(value || firstFree)!;
  const [view, setView] = useState(monthIndex(start));
  const [focus, setFocus] = useState(value || firstFree);
  const gridRef = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(false);

  const locale = lang === 'en' ? 'en-GB' : 'es-ES';
  const y = Math.floor(view / 12);
  const m = view % 12;
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(y, m, 1));
  // 1 de enero de 2024 fue lunes
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(2024, 0, 1 + i);
    return { short: new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(d), long: new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(d) };
  });
  const weeks = monthMatrix(y, m);
  const days = weeks.flat().filter((d): d is string => !!d);
  const tabbable = days.includes(focus) ? focus : (days.find((d) => isSelectableDay(d, now)) ?? days[0]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focus}"]`)?.focus();
  }, [focus, view]);

  const goTo = (iso: string) => {
    const d = fromISODate(iso)!;
    const clamped = iso < today ? today : d > last ? toISODate(last) : iso;
    moveFocus.current = true;
    setFocus(clamped);
    setView(monthIndex(fromISODate(clamped)!));
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    const d = fromISODate(iso)!;
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in steps) {
      e.preventDefault();
      goTo(toISODate(addDays(d, steps[e.key])));
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      goTo(toISODate(new Date(d.getFullYear(), d.getMonth() + (e.key === 'PageUp' ? -1 : 1), d.getDate())));
    }
  };

  const navBtn = 'grid size-10 place-items-center rounded-[3px] border border-line transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line';

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p id={labelId} className="font-display text-[1.15rem] font-semibold first-letter:uppercase" aria-live="polite">
          {monthLabel}
        </p>
        <div className="flex gap-1.5">
          <button type="button" className={navBtn} aria-label={t.visit.prevMonth} disabled={view <= monthIndex(now)} onClick={() => setView((v) => v - 1)}>
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" className={navBtn} aria-label={t.visit.nextMonth} disabled={view >= monthIndex(last)} onClick={() => setView((v) => v + 1)}>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <table
        ref={gridRef}
        role="grid"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        data-field="date"
        className={`mt-3 w-full table-fixed border-collapse ${invalid ? 'outline outline-1 outline-offset-4 outline-brand' : ''}`}
      >
        <thead>
          <tr>
            {weekdays.map((w) => (
              <th key={w.long} scope="col" abbr={w.long} className="pb-2 text-center text-[0.72rem] font-semibold uppercase text-muted">
                {w.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, i) => (
            <tr key={i}>
              {week.map((iso, j) => {
                if (!iso) return <td key={j} />;
                const free = isSelectableDay(iso, now);
                const selected = iso === value;
                const isToday = iso === today;
                return (
                  <td key={j} className="p-[2px] text-center">
                    <button
                      type="button"
                      data-date={iso}
                      tabIndex={iso === tabbable ? 0 : -1}
                      aria-pressed={selected}
                      aria-disabled={!free || undefined}
                      aria-label={`${formatVisitDate(iso, lang)}${isToday ? ` · ${t.visit.today}` : ''}`}
                      onClick={() => {
                        setFocus(iso);
                        if (free) onSelect(iso);
                      }}
                      onKeyDown={(e) => onKey(e, iso)}
                      className={`num relative mx-auto grid h-10 w-full max-w-12 place-items-center rounded-[3px] text-[0.92rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand ${
                        selected ? 'bg-ink text-white' : free ? 'text-ink hover:bg-bone' : `cursor-not-allowed text-muted/45 ${iso < today ? 'line-through' : ''}`
                      }`}
                    >
                      {Number(iso.slice(8))}
                      {isToday && <span aria-hidden className={`absolute bottom-1 size-1 rounded-full ${selected ? 'bg-white' : 'bg-brand'}`} />}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Miniatura con foto, precio y referencia del inmueble */
function PropertySummary({ p }: { p: Property }) {
  const { t, lang } = useI18n();
  const photo = p.media.photos[0];
  return (
    <div className="flex gap-4 border border-line p-3">
      {photo && <img src={photo.thumb} alt="" className="h-20 w-28 shrink-0 object-cover sm:h-24 sm:w-32" />}
      <div className="min-w-0 self-center">
        <p className="text-[0.9rem] font-semibold leading-snug">{propertyTitle(p, t)}</p>
        <p className="num font-display mt-1.5 text-[1.35rem] leading-none font-semibold">{formatPrice(p, lang)}</p>
        <p className="num mt-1.5 text-[0.75rem] uppercase tracking-[0.12em] text-muted">
          {t.common.reference} {p.ref}
        </p>
      </div>
    </div>
  );
}

/**
 * Solicitud de visita: calendario, hora preferida y datos de contacto, con resumen previo
 * y mensaje de WhatsApp preparado. La visita queda pendiente de que Javier la confirme.
 */
export function VisitDrawer({ p, open, onClose }: { p: Property; open: boolean; onClose: () => void }) {
  const { t, lang } = useI18n();
  const uid = useId();
  const v = t.visit;
  const [now, setNow] = useState(() => new Date());
  const [data, setData] = useState<VisitData>(EMPTY_VISIT);
  const [errors, setErrors] = useState<VisitErrors>({});
  const [view, setView] = useState<'form' | 'summary'>('form');
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formId = `${uid}-form`;

  // La fecha de referencia se actualiza cada vez que se abre el panel
  useEffect(() => {
    if (open) setNow(new Date());
  }, [open]);
  useEffect(() => {
    if (view === 'summary') headingRef.current?.focus();
  }, [view]);

  const errorText: Record<VisitError, string> = {
    required: t.forms.required,
    pastDate: v.errors.pastDate,
    unavailableTime: v.errors.unavailableTime,
    fullName: v.errors.fullName,
    invalidPhone: t.forms.invalidPhone,
    invalidEmail: t.forms.invalidEmail,
    acceptPrivacy: t.forms.acceptPrivacy,
  };
  const err = (k: keyof VisitData) => (errors[k] ? errorText[errors[k]!] : undefined);
  const set = <K extends keyof VisitData>(k: K, val: VisitData[K]) => {
    setData((d) => ({ ...d, [k]: val }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };
  const inv = (k: keyof VisitData) => ({ 'aria-invalid': !!errors[k] || undefined, 'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined });

  const selectDay = (iso: string) => {
    set('date', iso);
    if (data.time && !selectableSlots(iso, now).includes(data.time)) set('time', '');
  };

  const review = (e: FormEvent) => {
    e.preventDefault();
    const current = new Date();
    setNow(current);
    const found = validateVisit(data, current);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(formRef.current, VISIT_FIELDS, found);
      return;
    }
    setView('summary');
  };

  const title = propertyTitle(p, t);
  const pageUrl = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined;
  const message =
    view === 'summary'
      ? visitMessage(
          data,
          { title, ref: p.ref, price: formatPrice(p, lang), url: pageUrl },
          { intro: v.message, phone: t.forms.phone, email: t.forms.email, notes: v.notes, price: v.price, link: v.link, outro: v.messageOutro },
          lang,
        )
      : '';
  const available = data.date ? selectableSlots(data.date, now) : VISIT_SLOTS;
  const slotGroups: [string, string[]][] = [
    [v.morning, VISIT_SLOTS.filter((s) => s < AFTERNOON_FROM)],
    [v.afternoon, VISIT_SLOTS.filter((s) => s >= AFTERNOON_FROM)],
  ];

  const footer =
    view === 'form' ? (
      <button type="submit" form={formId} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] bg-brand text-[0.95rem] font-semibold text-white transition-colors hover:bg-brand-600">
        <CalendarCheck className="size-4" />
        {v.review}
      </button>
    ) : (
      // En móvil van apilados: flex-1 solo desde sm, porque en columna anularía la altura h-12 del enlace
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => setView('form')}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-ink/20 px-5 text-[0.9rem] font-semibold hover:border-ink"
        >
          <Pencil className="size-4" />
          {v.edit}
        </button>
        <a
          href={whatsappUrl(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] bg-brand px-5 text-[0.95rem] font-semibold text-white transition-colors hover:bg-brand-600 sm:flex-1"
        >
          <WhatsappIcon className="size-[1.1rem]" />
          {v.send}
        </a>
      </div>
    );

  return (
    <Drawer open={open} onClose={onClose} title={v.cta} eyebrow={`${t.common.ref} ${p.ref}`} footer={footer} width="sm:w-[36rem]">
      <PropertySummary p={p} />
      <motion.div key={view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
        {view === 'form' ? (
          <form ref={formRef} id={formId} onSubmit={review} noValidate className="mt-7 space-y-8">
            <section aria-labelledby={`${uid}-day`}>
              <h3 id={`${uid}-day`} className="field-label">
                1 · {v.dayTitle}
              </h3>
              <VisitCalendar value={data.date} onSelect={selectDay} now={now} invalid={!!errors.date} describedBy={errors.date ? `${uid}-date-err` : undefined} />
              {errors.date ? (
                <p id={`${uid}-date-err`} className="mt-2 text-[0.78rem] text-brand" role="alert">
                  {err('date')}
                </p>
              ) : (
                <p className="mt-2 text-[0.85rem] text-ink-2" aria-live="polite">
                  {data.date ? v.selected(formatVisitDate(data.date, lang)) : <span className="text-muted">{v.chooseDay}</span>}
                </p>
              )}
            </section>

            <section aria-labelledby={`${uid}-time`} data-field="time">
              <h3 id={`${uid}-time`} className="field-label">
                2 · {v.timeTitle}
              </h3>
              <div className="space-y-3">
                {slotGroups.map(([label, list]) => (
                  <Choice
                    key={label}
                    name={`${uid}-${label}`}
                    label={label}
                    size="sm"
                    value={data.time}
                    error={!!errors.time}
                    options={list.map((s) => ({ value: s, label: s, disabled: !available.includes(s) }))}
                    onChange={(s) => set('time', s)}
                  />
                ))}
              </div>
              {errors.time && (
                <p className="mt-2 text-[0.78rem] text-brand" role="alert">
                  {err('time')}
                </p>
              )}
              <p className="mt-3 flex gap-2 text-[0.78rem] leading-snug text-muted">
                <Info className="mt-px size-3.5 shrink-0" />
                {v.availability}
              </p>
            </section>

            <section aria-labelledby={`${uid}-data`} className="grid gap-4 sm:grid-cols-2">
              <h3 id={`${uid}-data`} className="field-label sm:col-span-2">
                3 · {v.dataTitle}
              </h3>
              <div data-field="name" className="sm:col-span-2">
                <Field label={v.fullName} id={`${uid}-name`} error={err('name')}>
                  <input id={`${uid}-name`} className="field" autoComplete="name" value={data.name} onChange={(e) => set('name', e.target.value)} {...inv('name')} />
                </Field>
              </div>
              <div data-field="phone">
                <Field label={t.forms.phone} id={`${uid}-phone`} error={err('phone')}>
                  <input
                    id={`${uid}-phone`}
                    className="field"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={data.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    {...inv('phone')}
                  />
                </Field>
              </div>
              <div data-field="email">
                <Field label={t.forms.email} id={`${uid}-email`} error={err('email')} optional>
                  <input id={`${uid}-email`} className="field" type="email" autoComplete="email" value={data.email} onChange={(e) => set('email', e.target.value)} {...inv('email')} />
                </Field>
              </div>
              <div data-field="notes" className="sm:col-span-2">
                <Field label={v.notes} id={`${uid}-notes`} optional>
                  <textarea id={`${uid}-notes`} className="field" rows={3} placeholder={v.notesPlaceholder} value={data.notes} onChange={(e) => set('notes', e.target.value)} />
                </Field>
              </div>
              <div data-field="privacy" className="sm:col-span-2">
                <PrivacyCheck checked={data.privacy} onChange={(b) => set('privacy', b)} error={err('privacy')} />
              </div>
            </section>
          </form>
        ) : (
          <div className="mt-7">
            <h3 ref={headingRef} tabIndex={-1} className="font-display text-[1.35rem] font-semibold outline-none">
              {v.summaryTitle}
            </h3>
            <p className="mt-1.5 text-[0.9rem] text-muted">{v.summaryText}</p>
            <div className="mt-5 grid grid-cols-2 gap-px border border-line bg-line">
              <div className="bg-white p-4">
                <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
                  <CalendarCheck className="size-3.5" />
                  {v.date}
                </p>
                <p className="mt-2 font-semibold leading-snug first-letter:uppercase">{formatVisitDate(data.date, lang)}</p>
              </div>
              <div className="bg-white p-4">
                <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
                  <Clock className="size-3.5" />
                  {v.time}
                </p>
                <p className="num font-display mt-2 text-[1.5rem] leading-none font-semibold">{data.time}</p>
              </div>
            </div>
            <dl className="mt-5 divide-y divide-line border-y border-line text-[0.9rem]">
              {(
                [
                  [v.fullName, data.name],
                  [t.forms.phone, data.phone],
                  [t.forms.email, data.email],
                  [v.notes, data.notes],
                ] as const
              ).map(([k, val]) => (
                <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 py-2.5">
                  <dt className="text-muted">{k}</dt>
                  <dd className="break-words font-medium">{val.trim() || '—'}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 border-l-2 border-brand bg-bone p-4 text-[0.88rem] leading-relaxed" role="note">
              <p className="font-semibold">{v.pendingTitle}</p>
              <p className="mt-1 text-ink-2">{v.pending}</p>
            </div>
          </div>
        )}
      </motion.div>
    </Drawer>
  );
}
