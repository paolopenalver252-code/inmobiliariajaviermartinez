import { ArrowDown, ChevronDown, Pencil } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { formatEuro } from '../../lib/format';
import { CostsEditor } from './CostsEditor';
import { FINANCING_KEYS, PURCHASE_KEYS, useFinance, type CostKey } from './FinanceContext';

/**
 * Desplegable «Impuestos y gastos de compra», situado bajo el precio de las fichas en venta.
 * Comparte estado con el simulador hipotecario (FinanceContext): editar aquí recalcula la cuota.
 */
export function PurchaseCostsPanel() {
  const { t, lang } = useI18n();
  const f = useFinance();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState(false);
  const id = useId();
  const labels: Record<CostKey, string> = {
    notary: t.mortgage.notary,
    registry: t.mortgage.registry,
    agency: t.mortgage.agency,
    taxes: t.mortgage.taxes,
    appraisal: t.mortgage.appraisal,
    other: t.costs.other,
  };
  const row = (k: CostKey) => {
    const v = f.costs[k];
    if (k === 'other' && !v) return null;
    return (
      <div key={k} className="flex justify-between gap-4 py-1.5">
        <dt className="text-ink-2">{labels[k]}</dt>
        <dd className="num font-medium">{v !== null && v >= 0 ? formatEuro(v, lang) : '—'}</dd>
      </div>
    );
  };

  return (
    <div className="border-t border-line pt-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        className="flex w-full items-center justify-between gap-3 py-1 text-left text-[0.9rem] font-semibold hover:text-brand"
      >
        <span>{t.costs.title}</span>
        <span className="flex items-center gap-2">
          <span className="num text-[0.85rem] font-medium text-muted">+ {formatEuro(f.costsTotal, lang)}</span>
          <ChevronDown className={`size-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-3 text-[0.88rem]">
              {edit ? (
                <CostsEditor />
              ) : (
                <>
                  <dl>
                    <div className="flex justify-between gap-4 py-1.5">
                      <dt className="text-ink-2">{t.costs.price}</dt>
                      <dd className="num font-semibold">{f.price !== null ? formatEuro(f.price, lang) : '—'}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted">{t.costs.purchaseGroup}</p>
                  <dl className="mt-1">{PURCHASE_KEYS.map(row)}</dl>
                  <p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted">{t.costs.financingGroup}</p>
                  <dl className="mt-1">{FINANCING_KEYS.map(row)}</dl>
                  <dl className="mt-3 space-y-1.5 border-t border-ink pt-3">
                    <div className="flex justify-between gap-4">
                      <dt className="font-medium">{t.costs.totalCosts}</dt>
                      <dd className="num font-semibold">{formatEuro(f.costsTotal, lang)}</dd>
                    </div>
                    <div className="flex justify-between gap-4 text-[0.98rem]">
                      <dt className="font-semibold">{t.costs.total}</dt>
                      <dd className="num font-bold">{formatEuro(f.acquisitionTotal, lang)}</dd>
                    </div>
                  </dl>
                </>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="button" onClick={() => setEdit((e) => !e)} className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold hover:text-brand">
                  <Pencil className="size-3.5" />
                  {edit ? t.common.close : t.mortgage.costsEdit}
                </button>
                <a href="#simulador" className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-brand hover:text-brand-700">
                  <ArrowDown className="size-3.5" />
                  {t.costs.toSimulator}
                </a>
              </div>
              <p className="mt-3 text-[0.74rem] leading-snug text-muted">
                {t.costs.linked} {t.costs.disclaimer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
