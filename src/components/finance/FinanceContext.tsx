/**
 * Estado financiero de una ficha en venta: única fuente de datos para el desglose de
 * «Impuestos y gastos de compra» y para el simulador hipotecario. Ambos leen y escriben aquí,
 * de modo que nunca muestran importes distintos.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  calculateMortgage,
  clampYears,
  estimateTaxes,
  parseMoney,
  parseRate,
  sumCosts,
  variableRate,
  type MortgageResult,
  type PurchaseCosts,
} from '../../lib/mortgage';
import type { Property } from '../../services/catalog/types';

/** Tipo de referencia del simulador de la web original para hipoteca fija (editable) */
export const DEFAULT_FIXED_TIN = '2,50';
export const DEFAULT_YEARS = 30;

export type CostKey = keyof PurchaseCosts | 'other';
/** Gastos de la compraventa frente a gastos asociados a la financiación */
export const PURCHASE_KEYS: CostKey[] = ['notary', 'registry', 'agency', 'taxes', 'other'];
export const FINANCING_KEYS: CostKey[] = ['appraisal'];

type CostInputs = Record<CostKey, string>;

const toInput = (n: number | null | undefined) => (n === null || n === undefined ? '' : String(Math.round(n)));

function initialCosts(p: Property): CostInputs {
  const c = p.purchaseCosts;
  return {
    notary: toInput(c?.notary),
    registry: toInput(c?.registry),
    agency: toInput(c?.agency),
    taxes: toInput(c?.taxes),
    appraisal: toInput(c?.appraisal),
    other: '',
  };
}

function defaultSavings(price: number, costs: number) {
  // Punto de partida orientativo: gastos + 20 % del precio (el usuario lo ajusta libremente).
  return Math.round((costs + price * 0.2) / 1000) * 1000;
}

export interface FinanceState {
  property: Property;
  // entradas (texto tal cual las escribe el usuario)
  priceInput: string;
  costInputs: CostInputs;
  taxesManual: boolean;
  savingsInput: string;
  years: number;
  rateMode: 'fijo' | 'variable';
  tinInput: string;
  indexInput: string;
  spreadInput: string;
  // valores interpretados
  price: number | null;
  costs: Record<CostKey, number | null>;
  /** Tipo impositivo implícito en la ficha original (impuestos / precio) */
  taxRate: number | null;
  purchaseCostsTotal: number;
  financingCostsTotal: number;
  costsTotal: number;
  /** Precio + gastos de compra + gastos de financiación */
  acquisitionTotal: number;
  savings: number | null;
  rate: number | null;
  rateFloored: boolean;
  result: MortgageResult;
  invalid: Partial<Record<'price' | 'savings' | 'tin' | 'index' | 'spread' | CostKey, boolean>>;
  // acciones
  setPrice: (v: string) => void;
  setCost: (k: CostKey, v: string) => void;
  resetCosts: () => void;
  setSavings: (v: string) => void;
  setYears: (y: number) => void;
  setRateMode: (m: 'fijo' | 'variable') => void;
  setTin: (v: string) => void;
  setIndex: (v: string) => void;
  setSpread: (v: string) => void;
}

const Ctx = createContext<FinanceState | null>(null);

export function FinanceProvider({ property, children }: { property: Property; children: ReactNode }) {
  const originalPrice = property.price.current;
  const taxRate = property.purchaseCosts && originalPrice > 0 ? property.purchaseCosts.taxes / originalPrice : null;

  const [priceInput, setPriceInput] = useState(String(originalPrice));
  const [costInputs, setCostInputs] = useState<CostInputs>(() => initialCosts(property));
  const [taxesManual, setTaxesManual] = useState(false);
  const [savingsInput, setSavingsInput] = useState(() => String(defaultSavings(originalPrice, property.purchaseCosts ? sumCosts(property.purchaseCosts) : 0)));
  const [years, setYearsState] = useState(DEFAULT_YEARS);
  const [rateMode, setRateMode] = useState<'fijo' | 'variable'>('fijo');
  const [tinInput, setTin] = useState(DEFAULT_FIXED_TIN);
  const [indexInput, setIndex] = useState('');
  const [spreadInput, setSpread] = useState('');

  const value = useMemo<FinanceState>(() => {
    const price = parseMoney(priceInput);
    const costs = Object.fromEntries(Object.entries(costInputs).map(([k, v]) => [k, parseMoney(v)])) as Record<CostKey, number | null>;
    const pos = (n: number | null) => (n !== null && n > 0 ? n : 0);
    const purchaseCostsTotal = PURCHASE_KEYS.reduce((a, k) => a + pos(costs[k]), 0);
    const financingCostsTotal = FINANCING_KEYS.reduce((a, k) => a + pos(costs[k]), 0);
    const costsTotal = purchaseCostsTotal + financingCostsTotal;
    const savings = parseMoney(savingsInput);

    let rate: number | null;
    let rateFloored = false;
    if (rateMode === 'fijo') rate = parseRate(tinInput);
    else {
      const v = variableRate(parseRate(indexInput), parseRate(spreadInput));
      rate = v.rate;
      rateFloored = v.floored;
    }
    const anyNegativeCost = Object.values(costs).some((c) => c !== null && c < 0);
    const result = calculateMortgage({ price, costs: anyNegativeCost ? -1 : costsTotal, savings, years, annualRate: rate });

    const invalid: FinanceState['invalid'] = {
      price: priceInput.trim() !== '' && (price === null || price <= 0),
      savings: savingsInput.trim() !== '' && (savings === null || savings < 0),
      tin: rateMode === 'fijo' && tinInput.trim() !== '' && (rate === null || rate < 0),
      index: rateMode === 'variable' && indexInput.trim() !== '' && parseRate(indexInput) === null,
      spread: rateMode === 'variable' && spreadInput.trim() !== '' && parseRate(spreadInput) === null,
    };
    for (const k of Object.keys(costInputs) as CostKey[]) invalid[k] = costInputs[k].trim() !== '' && (costs[k] === null || (costs[k] as number) < 0);

    return {
      property,
      priceInput,
      costInputs,
      taxesManual,
      savingsInput,
      years,
      rateMode,
      tinInput,
      indexInput,
      spreadInput,
      price,
      costs,
      taxRate,
      purchaseCostsTotal,
      financingCostsTotal,
      costsTotal,
      acquisitionTotal: (price !== null && price > 0 ? price : 0) + costsTotal,
      savings,
      rate,
      rateFloored,
      result,
      invalid,
      setPrice: (v) => {
        setPriceInput(v);
        // Si los impuestos no se han editado a mano, se recalculan con el tipo de la ficha original.
        if (!taxesManual && taxRate !== null) {
          const est = estimateTaxes(parseMoney(v), taxRate);
          if (est !== null) setCostInputs((c) => ({ ...c, taxes: String(est) }));
        }
      },
      setCost: (k, v) => {
        if (k === 'taxes') setTaxesManual(true);
        setCostInputs((c) => ({ ...c, [k]: v }));
      },
      resetCosts: () => {
        setTaxesManual(false);
        const base = initialCosts(property);
        const est = estimateTaxes(parseMoney(priceInput), taxRate);
        setCostInputs(est !== null ? { ...base, taxes: String(est) } : base);
      },
      setSavings: setSavingsInput,
      setYears: (y) => setYearsState(clampYears(y)),
      setRateMode,
      setTin,
      setIndex,
      setSpread,
    };
  }, [property, priceInput, costInputs, taxesManual, savingsInput, years, rateMode, tinInput, indexInput, spreadInput, taxRate]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFinance(): FinanceState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useFinance debe usarse dentro de FinanceProvider');
  return v;
}

export function useOptionalFinance(): FinanceState | null {
  return useContext(Ctx);
}
