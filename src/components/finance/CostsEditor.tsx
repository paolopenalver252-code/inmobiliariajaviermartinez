import { RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/I18nProvider';
import { formatEuro, formatPct } from '../../lib/format';
import { FINANCING_KEYS, PURCHASE_KEYS, useFinance, type CostKey } from './FinanceContext';
import { NumberField } from './inputs';

/** Desglose editable de gastos (compraventa y financiación). Lee y escribe el estado financiero compartido. */
export function CostsEditor({ showTotals = true }: { showTotals?: boolean }) {
  const { t, lang } = useI18n();
  const f = useFinance();
  const labels: Record<CostKey, string> = {
    notary: t.mortgage.notary,
    registry: t.mortgage.registry,
    agency: t.mortgage.agency,
    taxes: t.mortgage.taxes,
    appraisal: t.mortgage.appraisal,
    other: t.costs.other,
  };
  const hint = (k: CostKey) => {
    if (k === 'taxes') return f.taxesManual ? t.mortgage.taxesManual : f.taxRate !== null ? t.mortgage.taxesEstimated(formatPct(f.taxRate, lang, 1)) : undefined;
    if (k === 'appraisal') return t.costs.appraisalHint;
    if (k === 'other') return t.costs.otherHint;
    return undefined;
  };
  const group = (title: string, keys: CostKey[], total: number) => (
    <div>
      <div className="mb-3 flex items-baseline justify-between border-b border-line pb-2">
        <h4 className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">{title}</h4>
        <span className="num text-[0.9rem] font-semibold">{formatEuro(total, lang)}</span>
      </div>
      <div className="space-y-3">
        {keys.map((k) => (
          <div key={k} className="grid grid-cols-[1fr_9.5rem] items-start gap-3">
            <div className="pt-2.5">
              <p className="text-[0.9rem] font-medium text-ink">{labels[k]}</p>
              {hint(k) && <p className="mt-0.5 text-[0.76rem] leading-snug text-muted">{hint(k)}</p>}
            </div>
            <NumberField label={labels[k]} labelHidden compact value={f.costInputs[k]} onChange={(v) => f.setCost(k, v)} suffix="€" invalid={f.invalid[k]} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {group(t.costs.purchaseGroup, PURCHASE_KEYS, f.purchaseCostsTotal)}
      {group(t.costs.financingGroup, FINANCING_KEYS, f.financingCostsTotal)}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[0.76rem] text-muted">{t.mortgage.costsHint}</p>
        <button type="button" onClick={f.resetCosts} className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-ink hover:text-brand">
          <RotateCcw className="size-3.5" />
          {t.mortgage.resetCosts}
        </button>
      </div>
      {showTotals && (
        <dl className="space-y-2 border-t border-ink pt-4 text-[0.92rem]">
          <div className="flex justify-between">
            <dt>{t.costs.totalCosts}</dt>
            <dd className="num font-semibold">{formatEuro(f.costsTotal, lang)}</dd>
          </div>
          <div className="flex justify-between text-[1.02rem]">
            <dt className="font-semibold">{t.mortgage.totalCost}</dt>
            <dd className="num font-bold">{formatEuro(f.acquisitionTotal, lang)}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
