import { ChevronDown, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { whatsappUrl } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { formatEuro, formatNumber, formatPct } from '../../lib/format';
import { MAX_YEARS, MIN_YEARS } from '../../lib/mortgage';
import { propertyTitle } from '../../lib/property';
import { WhatsappIcon } from '../ui/Button';
import { CostsEditor } from './CostsEditor';
import { useFinance } from './FinanceContext';
import { AnimatedNumber, NumberField, RangeField } from './inputs';

/** Gráfico circular: distribución del coste total entre ahorro aportado y financiación */
function Donut({ savingsShare, label }: { savingsShare: number; label: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const s = Math.max(0, Math.min(1, savingsShare));
  return (
    <svg viewBox="0 0 128 128" className="size-32 shrink-0 -rotate-90" role="img" aria-label={label}>
      <circle cx="64" cy="64" r={r} fill="none" stroke="var(--color-brand)" strokeWidth="14" />
      <motion.circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="14"
        strokeDasharray={c}
        initial={false}
        animate={{ strokeDashoffset: c * (1 - s) }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

/** Plazo: permite escribir libremente y se ajusta a 5–40 años al salir del campo */
function YearsField({ years, onYears, label, unit }: { years: number; onYears: (n: number) => void; label: string; unit: string }) {
  const [text, setText] = useState(String(years));
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) setText(String(years));
  }, [years, focused]);
  const n = parseInt(text, 10);
  const out = text.trim() !== '' && (!Number.isFinite(n) || n < MIN_YEARS || n > MAX_YEARS);
  return (
    <div onFocus={() => setFocused(true)} onBlur={() => {
      setFocused(false);
      onYears(Number.isFinite(n) ? n : years);
    }}>
      <NumberField
        label={label}
        labelHidden
        kind="int"
        value={text}
        invalid={out}
        onChange={(v) => {
          setText(v);
          const k = parseInt(v, 10);
          if (Number.isFinite(k) && k >= MIN_YEARS && k <= MAX_YEARS) onYears(k);
        }}
        suffix={unit}
      />
    </div>
  );
}

export function MortgageCalculator() {
  const { t, lang } = useI18n();
  const f = useFinance();
  const p = f.property;
  const [showCosts, setShowCosts] = useState(false);
  const r = f.result;
  const euro = useCallback((n: number) => formatEuro(n, lang), [lang]);
  const euro2 = useCallback((n: number) => formatEuro(n, lang, 2), [lang]);

  const sliderMax = Math.max(10000, Math.ceil(Math.max(f.acquisitionTotal, f.savings ?? 0) / 1000) * 1000);
  const variablePending = f.rateMode === 'variable' && f.rate === null && r.loan > 0;
  const showNumbers = r.ok && !variablePending;
  const title = propertyTitle(p, t);
  const waText = t.mortgage.waMessage(title, p.ref, showNumbers && r.monthly > 0 ? formatEuro(r.monthly, lang, 2) : '');

  return (
    <section id="simulador" aria-labelledby="simulador-titulo" className="scroll-mt-28">
      <p className="eyebrow text-muted">{t.mortgage.eyebrow}</p>
      <h2 id="simulador-titulo" className="font-display mt-2 text-[2rem] leading-tight font-semibold sm:text-[2.4rem]">
        {t.mortgage.title}
      </h2>
      <p className="mt-3 max-w-2xl text-[0.98rem] leading-relaxed text-ink-2/80">{t.mortgage.subtitle}</p>

      <div className="mt-8 grid border border-line xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Controles */}
        <div className="space-y-7 p-5 sm:p-8">
          <NumberField label={t.mortgage.price} value={f.priceInput} onChange={f.setPrice} suffix="€" invalid={f.invalid.price} />

          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="field-label">{t.mortgage.costs}</p>
                <p className="num font-display text-[1.35rem] font-semibold">{formatEuro(f.costsTotal, lang)}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCosts((s) => !s)}
                aria-expanded={showCosts}
                aria-controls={showCosts ? 'simulador-gastos' : undefined}
                className="inline-flex items-center gap-1.5 pb-1 text-[0.85rem] font-semibold text-ink hover:text-brand"
              >
                {showCosts ? t.mortgage.costsHide : t.mortgage.costsEdit}
                <ChevronDown className={`size-4 transition-transform duration-300 ${showCosts ? 'rotate-180' : ''}`} />
              </button>
            </div>
            <AnimatePresence initial={false}>
              {showCosts && (
                <motion.div
                  id="simulador-gastos"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 bg-bone p-4 sm:p-5">
                    <CostsEditor showTotals={false} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-3">
              <span className="text-[0.9rem] font-semibold">{t.mortgage.totalCost}</span>
              <span className="num text-[1.1rem] font-bold">{formatEuro(f.acquisitionTotal, lang)}</span>
            </div>
          </div>

          <div>
            <NumberField label={t.mortgage.savings} value={f.savingsInput} onChange={f.setSavings} suffix="€" invalid={f.invalid.savings} />
            <RangeField
              label={t.mortgage.savings}
              value={f.savings ?? 0}
              min={0}
              max={sliderMax}
              step={1000}
              onChange={(v) => f.setSavings(String(v))}
              valueText={formatEuro(f.savings ?? 0, lang)}
            />
            <p className="num mt-1 text-[0.8rem] text-muted">{t.mortgage.savingsShare(formatPct(r.savingsShare, lang, 1))}</p>
          </div>

          <div>
            <div className="grid grid-cols-[1fr_8rem] items-end gap-4">
              <p className="field-label mb-3!">{t.mortgage.years}</p>
              <YearsField years={f.years} onYears={f.setYears} label={t.mortgage.years} unit={t.mortgage.yearsUnit} />
            </div>
            <RangeField label={t.mortgage.years} value={f.years} min={MIN_YEARS} max={MAX_YEARS} step={1} onChange={f.setYears} valueText={`${f.years} ${t.mortgage.yearsUnit}`} />
            <div className="num flex justify-between text-[0.75rem] text-muted">
              <span>
                {MIN_YEARS} {t.mortgage.yearsUnit}
              </span>
              <span>
                {MAX_YEARS} {t.mortgage.yearsUnit}
              </span>
            </div>
          </div>

          <div>
            <p className="field-label">{t.mortgage.rateType}</p>
            <div role="radiogroup" aria-label={t.mortgage.rateType} className="grid h-12 grid-cols-2 rounded-[3px] border border-line bg-bone p-1">
              {(['fijo', 'variable'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={f.rateMode === m}
                  onClick={() => f.setRateMode(m)}
                  className={`rounded-[2px] text-[0.88rem] font-semibold transition-colors ${f.rateMode === m ? 'bg-ink text-white' : 'text-ink-2 hover:text-ink'}`}
                >
                  {m === 'fijo' ? t.mortgage.fixed : t.mortgage.variable}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {f.rateMode === 'fijo' ? (
                <motion.div key="fijo" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="mt-4">
                  <NumberField label={t.mortgage.tin} kind="rate" value={f.tinInput} onChange={f.setTin} suffix="%" invalid={f.invalid.tin} hint={t.mortgage.tinFixedHint} />
                </motion.div>
              ) : (
                <motion.div key="variable" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="mt-4 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField label={t.mortgage.index} kind="rate" value={f.indexInput} onChange={f.setIndex} suffix="%" invalid={f.invalid.index} hint={t.mortgage.indexHint} />
                    <NumberField label={t.mortgage.spread} kind="rate" value={f.spreadInput} onChange={f.setSpread} suffix="%" invalid={f.invalid.spread} hint={t.mortgage.spreadHint} />
                  </div>
                  {f.rate !== null && (
                    <p className="num text-[0.85rem] font-semibold">
                      {t.mortgage.variableResult(`${formatNumber(f.rate, lang, 2)} %`)}
                      {f.rateFloored && <span className="block font-normal text-muted">{t.mortgage.variableFloored}</span>}
                    </p>
                  )}
                  <p className="flex gap-2 text-[0.8rem] leading-snug text-muted">
                    <Info className="mt-0.5 size-3.5 shrink-0" />
                    {t.mortgage.variableNote}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Resumen financiero */}
        <div className="flex flex-col border-t border-line bg-bone p-5 sm:p-8 xl:border-l xl:border-t-0">
          <p className="field-label">{f.rateMode === 'variable' ? t.mortgage.monthlyVariable : t.mortgage.monthly}</p>
          <div className="mt-1 flex items-baseline gap-2" aria-live="polite">
            {showNumbers ? (
              <>
                <span className="num font-display text-[3.4rem] leading-none font-semibold tracking-[-0.03em] text-ink sm:text-[4.2rem]">
                  <AnimatedNumber value={r.monthly} format={euro2} />
                </span>
                <span className="text-[1rem] font-medium text-muted">{t.common.perMonth}</span>
              </>
            ) : (
              <span className="font-display text-[3.4rem] leading-none font-semibold text-ink/25 sm:text-[4.2rem]">—</span>
            )}
          </div>
          <div className="mt-2 h-[3px] w-16 bg-brand" aria-hidden />

          {!r.ok && (
            <ul className="mt-4 space-y-1 text-[0.85rem] text-brand-700">
              {r.issues.map((i) => (
                <li key={i}>{t.mortgage.errors[i]}</li>
              ))}
            </ul>
          )}
          {variablePending && r.ok && <p className="mt-4 text-[0.88rem] text-ink-2">{t.mortgage.enterVariable}</p>}
          {r.fullyCovered && (
            <p className="mt-4 text-[0.9rem] font-medium text-ink">
              {t.mortgage.fullyCovered} {r.surplus > 0 && t.mortgage.surplus(formatEuro(r.surplus, lang))}
            </p>
          )}

          <div className="mt-7 flex items-center gap-6">
            <Donut savingsShare={r.savingsShare} label={t.mortgage.chartLabel} />
            <ul className="space-y-3 text-[0.88rem]">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 size-3 shrink-0 bg-ink" aria-hidden />
                <span>
                  <span className="block text-muted">{t.mortgage.chartSavings}</span>
                  <span className="num font-semibold">
                    {formatEuro(Math.min(f.savings ?? 0, r.totalCost), lang)} · {formatPct(r.savingsShare, lang)}
                  </span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 size-3 shrink-0 bg-brand" aria-hidden />
                <span>
                  <span className="block text-muted">{t.mortgage.chartLoan}</span>
                  <span className="num font-semibold">
                    {formatEuro(r.loan, lang)} · {formatPct(r.totalCost > 0 ? r.loan / r.totalCost : 0, lang)}
                  </span>
                </span>
              </li>
            </ul>
          </div>

          <dl className="mt-8 divide-y divide-line border-y border-line text-[0.92rem]">
            {[
              [t.mortgage.totalCost, formatEuro(r.totalCost, lang)],
              [t.mortgage.loan, formatEuro(r.loan, lang)],
              [t.mortgage.financing, formatPct(r.financingPct, lang, 1)],
              [t.mortgage.totalInterest, showNumbers ? euro(r.totalInterest) : '—'],
              [t.mortgage.totalRepaid, showNumbers ? euro(r.totalRepaid) : '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-ink-2">{k}</dt>
                <dd className="num shrink-0 font-semibold whitespace-nowrap text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          {r.financingPct > 0.8 && showNumbers && <p className="mt-3 text-[0.8rem] leading-snug text-muted">{t.mortgage.highFinancing}</p>}

          <a
            href={whatsappUrl(waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex h-13 items-center justify-center gap-2.5 rounded-[3px] bg-brand px-6 text-[0.95rem] font-semibold text-white transition-colors hover:bg-brand-600"
          >
            <WhatsappIcon className="size-[1.1rem]" />
            {t.mortgage.cta}
          </a>
        </div>
      </div>
      <p className="mt-4 max-w-4xl text-[0.78rem] leading-relaxed text-muted">{t.mortgage.disclaimer}</p>
    </section>
  );
}
