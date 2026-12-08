import { ownersIntro } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { useFitSticky } from '../../lib/hooks';
import { ValuationWizard } from './ValuationWizard';

function Criteria({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  return (
    <div className={className}>
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">{t.valuation.criteriaTitle}</p>
      <ul className="mt-4 grid grid-cols-2 border-t border-line">
        {t.valuation.criteria.map((c, i) => (
          <li key={c} className={`border-b border-line py-3.5 text-[0.95rem] font-medium ${i % 2 ? 'pl-4' : 'pr-4'}`}>
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Bloque completo: texto original de «Ofrecer propiedad» + formulario de valoración en tres pasos */
export function ValuationBlock({
  id = 'valoracion',
  showIntro = true,
  eyebrow,
  title,
}: {
  id?: string;
  showIntro?: boolean;
  /** Para no repetir el titular cuando la página ya lo muestra en su portada */
  eyebrow?: string;
  title?: string;
}) {
  const { t, pick } = useI18n();
  const intro = pick(ownersIntro);
  const stickyRef = useFitSticky<HTMLDivElement>(112);
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="scroll-mt-20 bg-bone py-20 sm:py-24 lg:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <div ref={stickyRef} className="lg:sticky lg:top-28">
            <p className="eyebrow text-muted">{eyebrow ?? t.valuation.eyebrow}</p>
            <h2 id={`${id}-titulo`} className="font-display mt-3 text-[clamp(2rem,3.4vw,2.9rem)] leading-[1] font-semibold">
              {title ?? t.valuation.title}
            </h2>
            {showIntro ? (
              <div className="mt-6 space-y-4 text-[0.95rem] leading-relaxed text-ink-2/80">
                {intro.slice(1).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-[1rem] leading-relaxed text-ink-2/80">{t.valuation.subtitle}</p>
            )}
            <Criteria className="mt-8" />
            <p className="mt-5 text-[0.8rem] leading-snug text-muted">{t.valuation.note}</p>
          </div>
        </div>
        <div className="lg:col-span-8">
          <ValuationWizard />
        </div>
      </div>
    </section>
  );
}
