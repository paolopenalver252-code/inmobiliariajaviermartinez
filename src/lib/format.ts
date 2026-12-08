import type { Lang, Property } from '../services/catalog/types';

const locale = (lang: Lang) => (lang === 'en' ? 'en-GB' : 'es-ES');

/** 190000 → "190.000 €". Usa agrupación de miles también en números de 4 cifras (estilo inmobiliario). */
export function formatEuro(n: number, lang: Lang = 'es', decimals = 0): string {
  if (!Number.isFinite(n)) return '—';
  const s = new Intl.NumberFormat(locale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: 'always',
  } as Intl.NumberFormatOptions).format(n);
  return lang === 'en' ? `€${s}` : `${s} €`;
}

export function formatNumber(n: number, lang: Lang = 'es', decimals = 0): string {
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat(locale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: 'always',
  } as Intl.NumberFormatOptions).format(n);
}

export function formatPct(fraction: number, lang: Lang = 'es', decimals = 0): string {
  if (!Number.isFinite(fraction)) return '—';
  return `${formatNumber(fraction * 100, lang, decimals)} %`;
}

export function formatPrice(p: Property, lang: Lang = 'es'): string {
  const base = formatEuro(p.price.current, lang);
  return p.price.period === 'mes' ? `${base}${lang === 'en' ? ' /month' : ' /mes'}` : base;
}

export function shortPrice(p: Property, lang: Lang = 'es'): string {
  const v = p.price.current;
  if (p.price.period === 'mes') return formatEuro(v, lang);
  if (v >= 1_000_000) return `${formatNumber(v / 1_000_000, lang, 1)}M €`;
  return lang === 'en' ? `€${formatNumber(Math.round(v / 1000), lang)}k` : `${formatNumber(Math.round(v / 1000), lang)}k €`;
}
