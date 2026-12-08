import { ArrowRight } from 'lucide-react';
import { motion, useInView, useReducedMotion, useScroll } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ContactDetails } from '../components/home/HomeSections';
import { translateCondition } from '../components/search/FilterFields';
import { ShopperWizard } from '../components/shopper/ShopperWizard';
import { ButtonLink } from '../components/ui/Button';
import { PageHero } from '../components/ui/PageHero';
import { SectionIntro } from '../components/ui/SectionIntro';
import { Reveal, RevealImage } from '../components/ui/motion';
import { useI18n } from '../i18n/I18nProvider';
import { filtersFromParams } from '../lib/search';
import { agentJsonLd, useSeo } from '../lib/seo';
import { shopperFromFilters } from '../lib/shopper';

const pad = (n: number) => String(n).padStart(2, '0');
const PHOTOS = [
  { src: '/images/marca/javier-2.webp', pos: 'object-top' },
  { src: '/images/inmuebles/144-jm/03-lg.webp', pos: 'object-center' },
  { src: '/images/inmuebles/143-jm/17-lg.webp', pos: 'object-center' },
  { src: '/images/marca/javier-3.webp', pos: 'object-top' },
];

function Step({ i, title, text, active, onActive, extra }: { i: number; title: string; text: string; active: boolean; onActive: () => void; extra?: React.ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => {
    if (inView) onActive();
  }, [inView, onActive]);
  return (
    <li ref={ref} className="relative grid grid-cols-[2.75rem_1fr] gap-5 py-8 sm:grid-cols-[3rem_1fr] lg:min-h-[38vh] lg:py-12">
      <span
        className={`num relative z-10 grid size-11 place-items-center rounded-[2px] border text-[0.85rem] font-semibold transition-colors duration-500 sm:size-12 ${
          active ? 'border-brand bg-brand text-white' : 'border-ink/20 bg-bone text-ink'
        }`}
      >
        {pad(i + 1)}
      </span>
      <div className={`transition-opacity duration-500 ${active ? 'lg:opacity-100' : 'lg:opacity-45'}`}>
        <h3 className="font-display text-[1.7rem] leading-[1.05] font-semibold sm:text-[2.1rem]">{title}</h3>
        <p className="mt-3 max-w-lg text-[1rem] leading-relaxed text-ink-2/85">{text}</p>
        {extra}
        <img src={PHOTOS[i].src} alt="" loading="lazy" className={`mt-6 aspect-[16/10] w-full object-cover lg:hidden ${PHOTOS[i].pos}`} />
      </div>
    </li>
  );
}

export default function PersonalShopperPage() {
  const { t, lang } = useI18n();
  const s = t.shopper;
  const reduce = useReducedMotion();
  const [params] = useSearchParams();
  const { hash } = useLocation();
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 60%', 'end 60%'] });

  const search = params.toString();
  const prefill = useMemo(
    () => shopperFromFilters(filtersFromParams(new URLSearchParams(search)), t.valuation.conditions, (c) => translateCondition(c, lang === 'en')),
    [search, t, lang],
  );
  const prefilled = Object.keys(prefill).length > 0;

  useSeo({
    title: t.seo.shopper,
    description: t.seo.shopperDesc,
    image: '/images/inmuebles/68-jm/05-lg.webp',
    jsonLd: { ...agentJsonLd, makesOffer: { '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.eyebrow } } },
  });

  // Al llegar desde el catálogo con #busqueda, la página carga de forma diferida: se desplaza al montar
  useEffect(() => {
    if (hash === '#busqueda') requestAnimationFrame(() => document.getElementById('busqueda')?.scrollIntoView({ block: 'start' }));
  }, [hash]);

  return (
    <>
      <PageHero eyebrow={s.eyebrow} title={s.titleLines} text={s.subtitle} image="/images/inmuebles/68-jm/05-lg.webp" credit={s.credit}>
        <ButtonLink to={`/personal-shopper${search ? `?${search}` : ''}#busqueda`} size="lg" arrow>
          {s.cta}
        </ButtonLink>
      </PageHero>

      {/* Texto original del servicio */}
      <section className="py-20 sm:py-24 lg:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="eyebrow text-muted">{s.introEyebrow}</p>
            <h2 className="font-display font-semibold leading-[1.02] tracking-[-0.02em] mt-3 max-w-[18ch] text-[clamp(2.1rem,4vw,3.4rem)]">{s.introTitle.join(' ')}</h2>
            <Reveal className="mt-8 space-y-4 text-[1.05rem] leading-relaxed text-ink-2/85">
              {s.introText.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </Reveal>
            <Reveal delay={0.1}>
              <blockquote className="font-display mt-10 border-l-2 border-brand pl-5 text-[1.5rem] leading-snug font-semibold">«{s.quote}»</blockquote>
            </Reveal>
          </div>
          <div className="lg:col-span-6">
            <RevealImage src="/images/marca/javier-banner.webp" alt="Javier Marín" parallax={4} className="aspect-[16/10] w-full" imgClassName="object-[72%_30%]" />
            <p className="mt-8 text-[0.95rem] text-muted">{s.reasonsLead}</p>
            <ol className="mt-3 border-t border-ink/15">
              {s.reasons.map((r, i) => (
                <Reveal as="li" key={r} delay={i * 0.06} className="border-b border-ink/15 py-4">
                  <span className="font-display block text-[1.4rem] leading-tight font-semibold first-letter:uppercase sm:text-[1.65rem]">{r}</span>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Proceso con progreso ligado al scroll (sin bloquear el desplazamiento) */}
      <section className="bg-bone py-20 sm:py-24 lg:py-32">
        <div className="container-x">
          <SectionIntro eyebrow={s.processEyebrow} title={s.processTitle} text={s.processText} />
          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="hidden lg:col-span-5 lg:block">
              <div className="sticky top-28 aspect-[4/5] overflow-hidden bg-sand">
                {PHOTOS.map((ph, i) => (
                  <img
                    key={ph.src}
                    src={ph.src}
                    alt=""
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ph.pos} ${active === i ? 'opacity-100' : 'opacity-0'}`}
                  />
                ))}
                <p className="absolute bottom-4 left-4 bg-white/90 px-2.5 py-1 text-[0.72rem] font-medium">{s.photoCaptions[active]}</p>
              </div>
            </div>
            <ol ref={listRef} className="relative lg:col-span-7">
              <div aria-hidden className="absolute bottom-10 left-[1.35rem] top-10 w-px bg-ink/15 sm:left-6">
                <motion.div className="h-full w-full origin-top bg-brand" style={{ scaleY: reduce ? 1 : scrollYProgress }} />
              </div>
              {s.process.map((st, i) => (
                <Step
                  key={st.title}
                  i={i}
                  title={st.title}
                  text={st.text}
                  active={active === i}
                  onActive={() => setActive(i)}
                  extra={
                    i === 3 ? (
                      <Link to="/servicios#asesoramiento" className="mt-4 inline-flex items-center gap-2 text-[0.9rem] font-semibold hover:text-brand">
                        {s.processLink}
                        <ArrowRight className="size-4" />
                      </Link>
                    ) : undefined
                  }
                />
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Formulario de búsqueda personalizada */}
      <section id="busqueda" aria-labelledby="busqueda-titulo" className="scroll-mt-20 py-20 sm:py-24 lg:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow text-muted">{s.formEyebrow}</p>
              <h2 id="busqueda-titulo" className="font-display mt-3 text-[clamp(2rem,3.4vw,2.9rem)] leading-[1] font-semibold">
                {s.formTitle}
              </h2>
              <p className="mt-5 text-[1rem] leading-relaxed text-ink-2/80">{s.formText}</p>
              <div className="mt-8">
                <ContactDetails />
              </div>
            </div>
          </div>
          <div className="lg:col-span-8">
            <ShopperWizard key={search} initial={prefill} prefilled={prefilled} />
          </div>
        </div>
      </section>
    </>
  );
}
