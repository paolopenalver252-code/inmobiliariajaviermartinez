import { Phone } from 'lucide-react';
import { OwnerBenefits } from '../components/home/HomeSections';
import { ButtonLink } from '../components/ui/Button';
import { Reveal, RevealImage } from '../components/ui/motion';
import { PageHero } from '../components/ui/PageHero';
import { SectionIntro } from '../components/ui/SectionIntro';
import { ValuationBlock } from '../components/valuation/ValuationSections';
import { aboutChapters, company, ownersIntro, services } from '../data/company';
import { useI18n } from '../i18n/I18nProvider';
import { agentJsonLd, useSeo } from '../lib/seo';

const pad = (n: number) => String(n).padStart(2, '0');

/** Propietarios: «Tu vivienda merece algo más que un anuncio», con el texto original y la solicitud de valoración */
export default function OwnersPage() {
  const { t, pick } = useI18n();
  useSeo({ title: t.seo.sell, description: t.seo.sellDesc, image: '/images/inmuebles/64-jm/01-lg.webp', jsonLd: agentJsonLd });
  const intro = pick(ownersIntro);
  const process = pick(services.find((s) => s.id === 'compraventa')!.points!);
  const agent = aboutChapters.find((c) => c.id === 'que-os-pido')!;

  return (
    <>
      <PageHero
        eyebrow={t.sellPage.eyebrow}
        title={t.owners.title.split(/(?<=vivienda|home)\s/)}
        text={t.owners.text}
        image="/images/inmuebles/64-jm/01-lg.webp"
        credit="Ref. 64-jm · Alcuéscar"
      >
        <ButtonLink to="/vender#valoracion" size="lg" arrow>
          {t.valuation.cta}
        </ButtonLink>
        <ButtonLink to={company.phoneHref} size="lg" variant="ghost-light" icon={<Phone className="size-4" />}>
          {company.phone}
        </ButtonLink>
      </PageHero>

      {/* ¿Por dónde empezar? — texto original de «Ofrecer propiedad» */}
      <section className="py-20 sm:py-24 lg:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow text-muted">{t.owners.eyebrow}</p>
            </Reveal>
            <h2 className="font-display font-semibold leading-[1.02] tracking-[-0.02em] mt-3 text-[clamp(2rem,3.6vw,3.1rem)]">{t.sellPage.introTitle}</h2>
          </div>
          <div className="lg:col-span-8">
            <Reveal>
              <p className="font-display text-[clamp(1.4rem,2.4vw,2rem)] leading-[1.25] font-medium">{intro[0]}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-2xl text-[1.04rem] leading-relaxed text-ink-2/80">{intro[1]}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Qué te ofrezco */}
      <section className="pb-20 sm:pb-24 lg:pb-32">
        <div className="container-x">
          <SectionIntro eyebrow={t.owners.eyebrow} title={t.sellPage.benefitsTitle} />
          <OwnerBenefits className="mt-12" />
        </div>
      </section>

      {/* Cómo vendo tu vivienda — puntos reales del servicio de compraventa */}
      <section className="bg-ink py-20 text-white sm:py-24 lg:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <p className="eyebrow text-white/60">{t.nav.services}</p>
              </Reveal>
              <h2 className="font-display font-semibold leading-[1.02] tracking-[-0.02em] mt-3 text-[clamp(2rem,3.6vw,3.1rem)]">{t.sellPage.processTitle}</h2>
              <Reveal delay={0.1}>
                <p className="mt-5 max-w-sm text-[1rem] leading-relaxed text-white/70">{t.sellPage.processText}</p>
              </Reveal>
              <RevealImage src="/images/marca/javier-banner.webp" alt="Javier Marín" className="mt-10 hidden aspect-[16/10] lg:block" imgClassName="object-[70%_30%]" />
            </div>
          </div>
          <ol className="lg:col-span-7">
            {process.map((step, i) => (
              <Reveal as="li" key={step} delay={i * 0.04} className="relative grid grid-cols-[3.5rem_1fr] gap-4 pb-10 last:pb-0">
                {i < process.length - 1 && <span aria-hidden className="absolute bottom-0 left-[1.2rem] top-11 w-px bg-white/15" />}
                <span className="num grid size-10 place-items-center rounded-[2px] border border-white/25 text-[0.8rem] font-semibold text-white">{pad(i + 1)}</span>
                <p className="pt-1.5 text-[1.15rem] leading-snug font-medium sm:text-[1.3rem]">{step}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Agente único — texto original de «Qué os pido» */}
      <section className="py-20 sm:py-24 lg:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="eyebrow text-muted">{pick(agent.title)}</p>
            <h2 className="font-display mt-3 text-[clamp(2rem,3.4vw,2.9rem)] leading-[1] font-semibold">{t.sellPage.agentTitle}</h2>
          </div>
          <div className="lg:col-span-8">
            <Reveal>
              <blockquote className="border-l-2 border-brand pl-6">
                <p className="font-display text-[clamp(1.35rem,2.2vw,1.85rem)] leading-[1.3] font-medium">«{pick(agent.lead)}»</p>
              </blockquote>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-2xl text-[1.02rem] leading-relaxed text-ink-2/80">{pick(agent.body)[0]}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <ValuationBlock showIntro={false} />
    </>
  );
}
