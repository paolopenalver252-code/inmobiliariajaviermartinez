import { ArrowLeft, ArrowRight, Check, Pencil, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useI18n } from '../../i18n/I18nProvider';

/**
 * Piezas compartidas de los formularios por pasos (valoración y personal shopper):
 * estado y validación por paso, indicador de progreso, transición entre pasos,
 * navegación y resumen final editable.
 */

const EASE = [0.16, 1, 0.3, 1] as const;

/** Selector segmentado accesible (radios nativos) */
export function Choice<V extends string>({
  name,
  label,
  value,
  options,
  onChange,
  error,
  errorText,
  optional,
  size = 'md',
}: {
  name: string;
  label: string;
  value: V;
  options: { value: V; label: string; disabled?: boolean }[];
  onChange: (v: V) => void;
  error?: boolean;
  errorText?: string;
  /** Opcional: se puede desmarcar volviendo a pulsar la opción elegida */
  optional?: boolean;
  size?: 'sm' | 'md';
}) {
  const { t } = useI18n();
  const uid = useId();
  return (
    <fieldset data-field={name} aria-describedby={error ? `${uid}-err` : undefined}>
      <legend className="field-label">
        {label}
        {optional && <span className="ml-1 font-normal normal-case tracking-normal text-muted/80">({t.common.optional})</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <label
              key={o.value}
              className={`inline-flex cursor-pointer select-none items-center gap-2 rounded-[3px] border font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand has-[:disabled]:cursor-not-allowed has-[:disabled]:border-line has-[:disabled]:bg-bone has-[:disabled]:text-muted/60 has-[:disabled]:line-through ${
                size === 'sm' ? 'num h-10 px-3 text-[0.85rem]' : 'h-11 px-4 text-[0.9rem]'
              } ${on ? 'border-ink bg-ink text-white' : error ? 'border-brand bg-white' : 'border-line bg-white hover:border-ink/40'}`}
            >
              <input
                type="radio"
                className="sr-only"
                name={`${uid}-${name}`}
                value={o.value}
                checked={on}
                disabled={o.disabled}
                onChange={() => onChange(o.value)}
                onClick={() => optional && on && onChange('' as V)}
              />
              {on && size === 'md' && <Check className="size-3.5" />}
              {o.label}
            </label>
          );
        })}
      </div>
      {error && errorText && (
        <p id={`${uid}-err`} className="mt-1.5 text-[0.78rem] text-brand" role="alert">
          {errorText}
        </p>
      )}
    </fieldset>
  );
}

/** Lleva el foco al primer campo con error dentro de `root` */
export function focusFirstError(root: HTMLElement | null, order: string[], errors: Record<string, unknown>) {
  const first = order.find((k) => errors[k]);
  if (!first || !root) return;
  root.querySelector<HTMLElement>(`[data-field="${first}"] input:not([disabled]), [data-field="${first}"] select, [data-field="${first}"] textarea, [data-field="${first}"] button:not([aria-disabled="true"])`)?.focus();
}

/** Estado de un formulario por pasos. `validate` devuelve los errores del paso indicado. */
export function useWizard<F extends string, E extends string>({ stepFields, validate }: { stepFields: F[][]; validate: (step: number) => Partial<Record<F, E>> }) {
  const count = stepFields.length;
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0); // 0..count-1 pasos; count = resumen
  const [dir, setDir] = useState(1);
  const [maxStep, setMaxStep] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<F, E>>>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);

  // Al cambiar de paso, el foco va al título del paso (lectores de pantalla y teclado)
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) rootRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, reduce]);

  const go = (target: number) => {
    setDir(target > step ? 1 : -1);
    setStep(target);
    setMaxStep((m) => Math.max(m, target));
  };

  const next = (e?: FormEvent) => {
    e?.preventDefault();
    const clean = Object.fromEntries(Object.entries(validate(step)).filter(([, v]) => v)) as Partial<Record<F, E>>;
    setErrors(clean);
    if (Object.keys(clean).length) {
      focusFirstError(rootRef.current, stepFields[step], clean);
      return;
    }
    go(step + 1);
  };

  const clearError = (k: F) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  const reset = () => {
    setErrors({});
    setMaxStep(0);
    go(0);
  };

  return { step, dir, maxStep, errors, count, isSummary: step === count, go, next, clearError, reset, rootRef, headingRef };
}

export type Wizard = ReturnType<typeof useWizard>;

/** Marco común: cabecera con progreso, paso animado y navegación */
export function WizardShell({
  wizard: w,
  title,
  steps,
  summaryTitle,
  stepOf,
  reviewLabel,
  restartLabel,
  onRestart,
  children,
  className = '',
}: {
  wizard: Pick<Wizard, 'step' | 'dir' | 'maxStep' | 'count' | 'isSummary' | 'go' | 'next' | 'rootRef' | 'headingRef'>;
  title: string;
  steps: string[];
  summaryTitle: string;
  stepOf: (i: number, n: number) => string;
  reviewLabel: string;
  restartLabel: string;
  onRestart: () => void;
  children: ReactNode;
  className?: string;
}) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const { step, count, isSummary } = w;
  return (
    <div ref={w.rootRef} className={`scroll-mt-28 border border-line bg-white ${className}`}>
      <div className="border-b border-line px-5 pt-6 sm:px-9 sm:pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-display text-[1.45rem] font-semibold">{title}</p>
          <p className="num text-[0.82rem] font-medium text-muted" aria-live="polite">
            {isSummary ? summaryTitle : stepOf(step + 1, count)}
          </p>
        </div>
        {/* En móvil no caben todos los nombres: solo se ve el del paso actual, que ocupa el hueco libre;
            los demás quedan como número (con su nombre para lectores de pantalla) */}
        <ol className="mt-6 flex gap-3 sm:grid sm:gap-2" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }} aria-label={title}>
          {steps.map((label, i) => {
            const done = i < step;
            const current = i === step;
            const reachable = i <= w.maxStep && !current;
            return (
              <li key={label} className={`min-w-0 ${current ? 'flex-1' : 'shrink-0'}`}>
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => w.go(i)}
                  aria-current={current ? 'step' : undefined}
                  aria-label={`${i + 1}. ${label}`}
                  className="group flex w-full min-w-0 flex-col items-start gap-2 pb-4 text-left disabled:cursor-default"
                >
                  <span className="flex max-w-full min-w-0 items-center gap-2.5">
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-[2px] text-[0.78rem] font-semibold transition-colors duration-300 ${
                        done || isSummary ? 'bg-ink text-white' : current ? 'bg-brand text-white' : 'border border-line text-muted'
                      }`}
                    >
                      {done || isSummary ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    <span
                      className={`truncate text-[0.85rem] font-semibold ${current ? 'text-ink' : 'text-muted'} ${reachable ? 'group-hover:text-brand' : ''} ${
                        !current ? 'max-sm:sr-only' : ''
                      }`}
                    >
                      {label}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="-mx-5 h-[3px] bg-line sm:-mx-9" aria-hidden>
          <motion.div
            className="h-full bg-brand"
            initial={false}
            animate={{ width: `${(Math.min(step, count) / count) * 100}%` }}
            transition={{ duration: 0.6, ease: EASE }}
          />
        </div>
      </div>

      <form onSubmit={w.next} noValidate className="overflow-hidden px-5 py-7 sm:px-9 sm:py-9">
        <AnimatePresence mode="wait" custom={w.dir} initial={false}>
          <motion.div
            key={step}
            custom={w.dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 28 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -28 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: EASE }}
          >
            <h3 ref={w.headingRef} tabIndex={-1} className="font-display text-[1.25rem] font-semibold outline-none">
              {isSummary ? summaryTitle : steps[step]}
            </h3>
            {children}
          </motion.div>
        </AnimatePresence>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          {step > 0 ? (
            <button type="button" onClick={() => w.go(step - 1)} className="inline-flex h-12 items-center gap-2 text-[0.92rem] font-semibold hover:text-brand">
              <ArrowLeft className="size-4" />
              {t.common.back}
            </button>
          ) : (
            <span />
          )}
          {isSummary ? (
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex h-12 items-center gap-2 rounded-[3px] border border-ink/20 px-5 text-[0.92rem] font-semibold hover:border-ink"
            >
              <RotateCcw className="size-4" />
              {restartLabel}
            </button>
          ) : (
            <button
              type="submit"
              className="group inline-flex h-12 items-center gap-2.5 rounded-[3px] bg-brand px-6 text-[0.95rem] font-semibold text-white transition-colors hover:bg-brand-600"
            >
              {step === count - 1 ? reviewLabel : t.common.next}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/** Resumen final: un bloque por paso con botón «Editar» */
export function SummaryGroups({
  groups,
  onEdit,
  editLabel,
  columns = 'md:grid-cols-3',
}: {
  groups: { step: number; title: string; rows: [string, string][] }[];
  onEdit: (step: number) => void;
  editLabel: string;
  columns?: string;
}) {
  return (
    <div className={`grid gap-6 ${columns}`}>
      {groups.map((g) => (
        <section key={g.step} className="border-t border-ink pt-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">{g.title}</h4>
            <button type="button" onClick={() => onEdit(g.step)} className="inline-flex items-center gap-1 text-[0.8rem] font-semibold hover:text-brand">
              <Pencil className="size-3" />
              {editLabel}
              <span className="sr-only">: {g.title}</span>
            </button>
          </div>
          <dl className="mt-3 space-y-2 text-[0.88rem]">
            {g.rows.map(([k, val]) => (
              <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-3">
                <dt className="text-muted">{k}</dt>
                <dd className="break-words font-medium">{val || '—'}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
