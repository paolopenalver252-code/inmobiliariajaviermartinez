import { useI18n } from '../../i18n/I18nProvider';
import { formatNumber } from '../../lib/format';
import type { EnergyLetter, EnergyRating } from '../../services/catalog/types';

export const ENERGY_COLORS: Record<EnergyLetter, string> = {
  A: '#0f8a3c',
  B: '#3fa535',
  C: '#9bc31c',
  D: '#f0d500',
  E: '#f2a20f',
  F: '#e2601b',
  G: '#d7161b',
};
const LETTERS = Object.keys(ENERGY_COLORS) as EnergyLetter[];

/** Escala A–G con la calificación de consumo y emisiones publicada en la ficha original */
export function EnergyCertificate({ energy }: { energy: EnergyRating }) {
  const { t, lang } = useI18n();
  if (energy.status !== 'calificado') {
    return (
      <p className="text-[0.95rem] text-ink-2">
        <span className="font-semibold">{energy.status === 'en-tramite' ? t.property.energyPending : t.property.energyNotGiven}</span>
      </p>
    );
  }
  const cols = [
    energy.consumption && { key: 'c', title: t.property.energyConsumption, unit: t.property.energyUnitsC, ...energy.consumption },
    energy.emissions && { key: 'e', title: t.property.energyEmissions, unit: t.property.energyUnitsE, ...energy.emissions },
  ].filter(Boolean) as { key: string; title: string; unit: string; letter: EnergyLetter; value: number | null }[];

  return (
    <figure className="max-w-xl" aria-label={t.property.energyScale}>
      <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 gap-y-1.5 text-[0.8rem]">
        <span />
        {cols.map((c) => (
          <span key={c.key} className="w-24 text-center text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">
            {c.title}
          </span>
        ))}
        {LETTERS.map((L, i) => (
          <div key={L} className="contents">
            <div className="flex h-7 items-center">
              <span
                className="flex h-full items-center pl-2.5 font-display text-[0.95rem] font-bold text-white [clip-path:polygon(0_0,calc(100%-10px)_0,100%_50%,calc(100%-10px)_100%,0_100%)]"
                style={{ background: ENERGY_COLORS[L], width: `${36 + i * 9}%` }}
              >
                {L}
              </span>
            </div>
            {cols.map((c) => (
              <div key={c.key} className="flex h-7 w-24 items-center justify-center">
                {c.letter === L && (
                  <span
                    className="num flex h-7 min-w-[4.5rem] items-center justify-center gap-1 bg-ink px-2 text-[0.82rem] font-bold text-white [clip-path:polygon(10px_0,100%_0,100%_100%,10px_100%,0_50%)] pl-3"
                    title={c.value !== null ? `${formatNumber(c.value, lang, 2)} ${c.unit}` : undefined}
                  >
                    {L}
                    {c.value !== null && <span className="font-medium text-white/80">· {formatNumber(c.value, lang, 2)}</span>}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      {cols.some((c) => c.value !== null) && (
        <figcaption className="mt-3 text-[0.78rem] text-muted">
          {cols.map((c) => `${c.title}: ${c.unit}`).join(' · ')}
        </figcaption>
      )}
    </figure>
  );
}
