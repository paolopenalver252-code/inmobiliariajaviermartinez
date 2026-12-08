import { motion, useInView, useReducedMotion, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ButtonLink } from '../components/ui/Button';
import { Reveal, RevealImage } from '../components/ui/motion';
import { PlainHeader } from '../components/ui/PageHero';
import { aboutChapters, company, timeline, values, type AboutChapter } from '../data/company';
import { useI18n } from '../i18n/I18nProvider';
import { agentJsonLd, useSeo } from '../lib/seo';

const EASE = [0.16, 1, 0.3, 1] as const;
const pad = (n: number) => String(n).padStart(2, '0');

function Values() {
  const { pick } = useI18n();
  return (
    <ol className="mt-10 border-t border-line">
      {values.map((v, i) => (
        <Reveal as="li" key={v.title.es} delay={i * 0.04} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
          <h3 className="text-[1.05rem] font-semibold">{pick(v.title)}</h3>
          <p className="text-[0.95rem] leading-relaxed text-ink-2/75">{pick(v.text)}</p>
        </Reveal>
      ))}
    </ol>
  );
}

function Chapter({ c, i, onActive }: { c: AboutChapter; i: number; onActive: (i: number) => void }) {
  const { t, pick } = useI18n();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => {
    if (inView) onActive(i);
  }, [inView, i, onActive]);
  const body = pick(c.body);
  return (
    <article ref={ref} id={c.id} aria-labelledby={`${c.id}-t`} className="scroll-mt-28 border-t border-line py-16 first:border-t-0 lg:flex lg:min-h-[88svh] lg:flex-col lg:justify-center lg:py-24">
      {/* En móvil la primera foto ya está en la cabecera: se omite para no repetirla; el resto, centradas y apaisadas */}
      {i > 0 && <RevealImage src={c.photo} alt="Javier Marín Juez" className="mx-auto mb-10 aspect-[4/3] w-full max-w-md lg:hidden" imgClassName="object-[50%_20%]" />}
      <Reveal>
        <h2 id={`${c.id}-t`} className="font-display font-semibold leading-[1.02] tracking-[-0.02em] text-[clamp(2.1rem,4vw,3.4rem)]">
          {pick(c.title)}
        </h2>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-7 text-[clamp(1.15rem,1.6vw,1.35rem)] leading-[1.5] font-medium text-ink">{pick(c.lead)}</p>
      </Reveal>
      {c.id === 'a-donde-voy' && <Values />}
      {body.map((p) => (
        <Reveal key={p} delay={0.12}>
          <p className="mt-6 max-w-2xl text-[1.02rem] leading-relaxed text-ink-2/80">{p}</p>
        </Reveal>
      ))}
      {c.id === 'que-os-puedo-ofrecer' && (
        <Reveal delay={0.15}>
          <dl className="mt-10 grid max-w-lg grid-cols-2 border-t border-ink">
            <div className="border-r border-line py-5 pr-5">
              <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">API · {pick({ es: 'Nacional', en: 'National' })}</dt>
              <dd className="font-display num mt-2 text-[2.4rem] leading-none font-semibold">{company.licence.national}</dd>
            </div>
            <div className="py-5 pl-5">
              <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">API · Cáceres</dt>
              <dd className="font-display num mt-2 text-[2.4rem] leading-none font-semibold">{company.licence.provincial}</dd>
            </div>
          </dl>
        </Reveal>
      )}
      {c.id === 'que-os-pido' && (
        <Reveal delay={0.15} className="mt-10">
          <ButtonLink to="/contacto" arrow>
            {t.aboutPage.cta}
          </ButtonLink>
        </Reveal>
      )}
    </article>
  );
}

/**
 * Sección de scroll elaborada: fotografía fija que cambia con cada capítulo,
 * barra de progreso ligada al desplazamiento e índice navegable. Sin secuestrar el scroll.
 */
function Chapters() {
  const { pick } = useI18n();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start center', 'end center'] });
  const onActive = useRef((i: number) => setActive(i)).current;

  return (
    <section ref={ref} aria-label={pick({ es: 'Sobre mí', en: 'About me' })} className="relative">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-24 flex h-[calc(100svh-7rem)] flex-col py-8">
            <div className="relative flex-1 overflow-hidden bg-sand">
              {aboutChapters.map((c, i) => (
                <motion.img
                  key={c.id}
                  src={c.photo}
                  alt=""
                  loading={i === 0 ? 'eager' : 'lazy'}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                  initial={false}
                  animate={{
                    opacity: i === active ? 1 : 0,
                    scale: reduce ? 1 : i === active ? 1 : 1.06,
                    clipPath: reduce || i <= active ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                  }}
                  transition={{ duration: 0.9, ease: EASE }}
                />
              ))}
              <div className="absolute bottom-0 left-0 bg-ink px-4 py-3 text-white">
                <p className="num text-[0.75rem] font-semibold">
                  {pad(active + 1)} / {pad(aboutChapters.length)}
                </p>
              </div>
            </div>
            <div className="mt-5 h-[2px] bg-line">
              <motion.div className="h-full origin-left bg-brand" style={{ scaleX: scrollYProgress }} />
            </div>
            <nav className="mt-4" aria-label={pick({ es: 'Capítulos', en: 'Chapters' })}>
              <ol className="grid grid-cols-2 gap-x-6 gap-y-2">
                {aboutChapters.map((c, i) => (
                  <li key={c.id}>
                    <a
                      href={`#${c.id}`}
                      aria-current={i === active ? 'true' : undefined}
                      className={`text-[0.85rem] font-semibold transition-colors ${i === active ? 'text-ink' : 'text-muted hover:text-ink'}`}
                    >
                      <span className={`num mr-2 ${i === active ? 'text-brand' : ''}`}>{pad(i + 1)}</span>
                      {pick(c.title)}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
        <div className="lg:col-span-7">
          {aboutChapters.map((c, i) => (
            <Chapter key={c.id} c={c} i={i} onActive={onActive} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  const { t, pick } = useI18n();
  useSeo({
    title: t.seo.about,
    description: t.seo.aboutDesc,
    image: '/images/marca/javier-banner.webp',
    jsonLd: { ...agentJsonLd, employee: { '@type': 'Person', name: company.agent, jobTitle: 'Agente de la Propiedad Inmobiliaria' } },
  });
  return (
    <>
      <PlainHeader eyebrow={t.aboutPage.eyebrow} title={t.aboutPage.title} text={t.aboutPage.intro}>
        <p className="mt-4 max-w-md text-[0.85rem] text-muted lg:ml-auto">{t.aboutPage.licence}</p>
      </PlainHeader>
      <div className="container-x pt-10">
        <div className="relative">
          <RevealImage src="/images/marca/javier-banner.webp" alt="Javier Marín Juez" parallax={5} className="aspect-[4/3] w-full sm:aspect-[21/8]" imgClassName="object-[72%_22%]" loading="eager" />
          {/* Sello con datos verificados de la web original */}
          <div className="absolute bottom-3 left-3 max-w-[12.5rem] rounded-[3px] bg-white px-3.5 py-2.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] sm:bottom-5 sm:left-5 sm:max-w-[15rem] sm:px-5 sm:py-4">
            <p className="font-display text-[1.25rem] leading-none font-semibold tracking-[-0.02em] text-brand sm:text-[1.7rem]">{t.owners.since}</p>
            <p className="mt-1 text-[0.74rem] leading-snug text-ink-2/80 sm:text-[0.8rem]">{t.owners.sinceText}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/contacto" size="lg" arrow className="max-sm:w-full">
            {t.contact.formTitle}
          </ButtonLink>
          <a href={company.phoneHref} className="inline-flex h-14 items-center justify-center gap-2.5 rounded-[3px] border border-ink/20 px-7 text-[0.98rem] font-semibold hover:border-ink max-sm:w-full">
            {company.phone}
          </a>
        </div>
      </div>

      <Chapters />

      <section aria-labelledby="trayectoria" className="bg-ink py-20 text-white sm:py-24">
        <div className="container-x">
          <p className="eyebrow text-white/60">{t.aboutPage.eyebrow}</p>
          <h2 id="trayectoria" className="font-display mt-3 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1] font-semibold">
            {t.aboutPage.timelineTitle}
          </h2>
          <ol className="mt-12 grid gap-px bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {timeline.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 0.06} className="bg-ink p-6 lg:p-8">
                <p className="font-display text-[2.2rem] leading-none font-semibold">{pick(s.year)}</p>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-white/70">{pick(s.text)}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
