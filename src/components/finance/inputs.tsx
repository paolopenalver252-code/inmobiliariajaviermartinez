import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { formatNumber } from '../../lib/format';
import { parseMoney } from '../../lib/mortgage';

/** Campo numérico con sufijo (€, %, años). Formatea los miles al salir del campo. */
export function NumberField({
  label,
  value,
  onChange,
  suffix,
  invalid,
  hint,
  kind = 'money',
  className = '',
  compact = false,
  labelHidden = false,
  min,
}: {
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
  invalid?: boolean;
  hint?: ReactNode;
  kind?: 'money' | 'rate' | 'int';
  className?: string;
  compact?: boolean;
  labelHidden?: boolean;
  min?: number;
}) {
  const { t, lang } = useI18n();
  const id = useId();
  const hintId = useId();
  const [focused, setFocused] = useState(false);
  const display = !focused && kind === 'money' && parseMoney(value) !== null ? formatNumber(parseMoney(value)!, lang) : value;
  return (
    <div className={className}>
      <label htmlFor={id} className={labelHidden ? 'sr-only' : 'field-label'}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={kind === 'rate' ? 'decimal' : 'numeric'}
          autoComplete="off"
          className={`field num pr-12 text-right font-semibold ${compact ? 'h-10! text-[0.9rem]' : 'text-[1rem]'}`}
          value={display}
          aria-invalid={invalid || undefined}
          aria-describedby={hint || invalid ? hintId : undefined}
          min={min}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(kind === 'money' ? e.target.value.replace(/[^\d.,-]/g, '') : e.target.value.replace(/[^\d.,-]/g, ''))}
        />
        {suffix && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[0.85rem] font-medium text-muted">{suffix}</span>}
      </div>
      {(hint || invalid) && (
        <p id={hintId} className={`mt-1.5 text-[0.78rem] leading-snug ${invalid ? 'text-brand' : 'text-muted'}`}>
          {invalid ? t.mortgage.invalidNumber : hint}
        </p>
      )}
    </div>
  );
}

/** Slider personalizado con relleno de progreso */
export function RangeField({
  value,
  min,
  max,
  step,
  onChange,
  label,
  valueText,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  label: string;
  valueText: string;
}) {
  const pct = max > min ? ((Math.min(Math.max(value, min), max) - min) / (max - min)) * 100 : 0;
  return (
    <input
      type="range"
      className="range mt-2"
      min={min}
      max={max}
      step={step}
      value={Math.min(Math.max(value, min), max)}
      aria-label={label}
      aria-valuetext={valueText}
      style={{ ['--pct' as string]: `${pct}%` }}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

/** Cifra que se actualiza con una transición numérica breve */
export function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  const fmt = useRef(format);
  fmt.current = format;
  useEffect(() => {
    const format = fmt.current;
    const el = ref.current;
    if (!el) return;
    if (reduce || !Number.isFinite(prev.current) || !Number.isFinite(value)) {
      el.textContent = format(value);
      prev.current = value;
      return;
    }
    const controls = animate(prev.current, value, {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(v)),
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, reduce]);
  return <span ref={ref}>{format(value)}</span>;
}
