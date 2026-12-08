import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { aboutChapters, company, services, timeline, whatsappUrl } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { formatNumber } from '../../lib/format';
import { placeLabel, propertyPath, propertyTitle, typeLabel } from '../../lib/property';
import { activeProperties, closedProperties, featuredProperties } from '../../services/catalog/repository';
import type { Operation, Property } from '../../services/catalog/types';
import { ContactForm } from '../forms/ContactForm';
import { PropertyCard } from '../property/PropertyCard';
import { ButtonLink, WhatsappIcon } from '../ui/Button';
import { Reveal, RevealImage } from '../ui/motion';
import { SectionIntro } from '../ui/SectionIntro';

const EASE = [0.16, 1, 0.3, 1] as const;
const h2 = 'font-display font-semibold leading-[1.02] tracking-[-0.02em] text-[clamp(2rem,3.6vw,3.1rem)]';

/* ------------------------------------------------------------------ */
/* Catálogo destacado                                                  */
/* ------------------------------------------------------------------ */

type Tab = 'todos' | Operation;

export function FeaturedCatalog() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>('todos');
  const all = featuredProperties();
  const list = tab === 'todos' ? all : all.filter((p) => p.operation === tab);
  const shown = list.slice(0, 5);
  const target = tab === 'alquiler' ? '/alquilar' : tab === 'venta' ? '/comprar' : '/inmuebles';
  const tabs: Tab[] = ['todos', 'venta', 'alquiler'];
  const countFor = (k: Tab) => (k === 'todos' ? all.length : all.filter((p) => p.operation === k).length);

  return (
    <section aria-labelledby="destacados-titulo" className="pb-20 pt-14 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20">
      <div className="container-x">
        <h2 id="destacados-titulo" className="font-display text-[clamp(1.8rem,2.8vw,2.4rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
          {t.catalog.featuredTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-[0.98rem] leading-relaxed text-ink-2/70">{t.catalog.featuredSubtitle}</p>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line">
          <div className="flex gap-6" role="group" aria-label={t.search.operation}>
            {tabs.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                aria-pressed={tab === k}
                className={`relative -mb-px flex items-center gap-2 border-b-2 pb-3 text-[0.95rem] font-semibold transition-colors ${
                  tab === k ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {t.catalog.tabs[k]}
                <span className="num text-[0.75rem] font-medium text-muted">{countFor(k)}</span>
              </button>
            ))}
          </div>
          <Link to={target} className="group mb-3 inline-flex items-center gap-1.5 text-[0.9rem] font-semibold hover:text-brand">
            {t.catalog.viewAll(list.length)}
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <motion.ul layout className="mt-9 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.5, ease: EASE, delay: i * 0.04 }}
              >
                <PropertyCard p={p} priority={i < 3} />
              </motion.li>
            ))}
            <motion.li key="shopper" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Link
                to="/personal-shopper"
                className="group flex h-full min-h-[20rem] flex-col justify-between border-t-2 border-brand bg-bone p-7 transition-colors duration-300 hover:bg-sand/70 sm:p-8"
              >
                <span className="eyebrow text-muted">Personal shopper</span>
                <span>
                  <span className="font-display block text-[1.75rem] leading-[1.05] font-semibold">{t.catalog.shopperTitle}</span>
                  <span className="mt-3 block max-w-xs text-[0.96rem] leading-relaxed text-ink-2/75">{t.catalog.shopperText}</span>
                  <span className="mt-7 inline-flex items-center gap-2 text-[0.92rem] font-semibold text-brand">
                    {t.catalog.shopperCta}
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </span>
              </Link>
            </motion.li>
          </AnimatePresence>
        </motion.ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Comprar / Alquilar                                                   */
/* ------------------------------------------------------------------ */

export function BuyRent() {
  const { t } = useI18n();
  const panels = [
    {
      to: '/comprar',
      title: t.buyRent.buyTitle,
      text: t.buyRent.buyText,
      count: activeProperties('venta').length,
      img: '/images/inmuebles/123-jm-ve/01-lg.webp',
    },
    {
      to: '/alquilar',
      title: t.buyRent.rentTitle,
      text: t.buyRent.rentText,
      count: activeProperties('alquiler').length,
      img: '/images/inmuebles/145-jm/02-lg.webp',
    },
  ];
  return (
    <section aria-label={t.buyRent.eyebrow} className="pb-20 sm:pb-24 lg:pb-28">
      {/* Dos tarjetas gemelas: foto de fondo y, en el centro, el botón con la descripción y el número de inmuebles debajo.
          Toda la tarjeta es el enlace; el «botón» es solo visual para no anidar elementos interactivos */}
      <div className="container-x grid gap-6 md:grid-cols-2 lg:gap-10">
        {panels.map((p, i) => (
          <Reveal key={p.to} delay={i * 0.08}>
            <Link to={p.to} className="group relative isolate grid aspect-[4/3] place-items-center overflow-hidden bg-ink text-white lg:aspect-[3/2]">
              <img
                src={p.img}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
              />
              {/* Velo oscuro para que el texto se lea sobre cualquier foto */}
              <span className="absolute inset-0 -z-10 bg-ink/50 transition-colors duration-500 group-hover:bg-ink/60" aria-hidden />
              <div className="flex max-w-[22rem] flex-col items-center px-6 text-center">
                <h3 className="inline-flex h-14 items-center gap-2.5 rounded-[3px] bg-brand px-9 text-[1.15rem] font-semibold shadow-[0_6px_20px_-8px_rgb(0_0_0/0.5)] transition-colors duration-300 group-hover:bg-brand-600">
                  {p.title}
                  <ArrowRight className="size-[1.1rem] transition-transform duration-300 group-hover:translate-x-1" />
                </h3>
                <span className="mt-5 text-[0.98rem] leading-relaxed text-white/90">{p.text}</span>
                <span className="num mt-2 text-[0.9rem] font-semibold">{t.buyRent.count(p.count)}</span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Propietarios (venta y valoración en una sola sección)               */
/* ------------------------------------------------------------------ */

/** Ventajas reales del servicio para propietarios (texto de «Ofrecer propiedad» y «Servicios») */
export function OwnerBenefits({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  const { t } = useI18n();
  const line = dark ? 'border-white/15' : 'border-line';
  return (
    <ul className={`border-t ${line} ${className}`}>
      {t.owners.benefits.map((b, i) => (
        <Reveal as="li" key={b.title} delay={i * 0.04} className={`grid gap-1 border-b ${line} py-5 sm:grid-cols-[15rem_1fr] sm:gap-8`}>
          <h3 className="text-[1.02rem] font-semibold leading-snug">{b.title}</h3>
          <p className={`text-[0.95rem] leading-relaxed ${dark ? 'text-white/65' : 'text-ink-2/75'}`}>{b.text}</p>
        </Reveal>
      ))}
    </ul>
  );
}

export function OwnersCta() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="propietarios-titulo" className="bg-ink py-20 text-white sm:py-24 lg:py-28">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            {/* En móvil y tableta, horizontal y más baja para no ocupar media pantalla; vertical en escritorio */}
            <RevealImage src="/images/inmuebles/64-jm/01-lg.webp" alt="Casa en venta en Alcuéscar, ref. 64-jm" className="aspect-[3/2] w-full lg:aspect-[4/5]" />
            <p className="mt-3 text-[0.75rem] text-white/50">Ref. 64-jm · Alcuéscar</p>
          </div>
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow text-white/55">{t.owners.eyebrow}</p>
              <h2 id="propietarios-titulo" className={`${h2} mt-3 max-w-[18ch]`}>
                {t.owners.title}
              </h2>
              <p className="mt-6 max-w-xl text-[1.04rem] leading-relaxed text-white/75">{t.owners.text}</p>
            </Reveal>
            <OwnerBenefits dark className="mt-10" />
            <Reveal className="mt-9">
              <ButtonLink to="/vender" size="lg" arrow>
                {t.owners.cta}
              </ButtonLink>
            </Reveal>
          </div>
        </div>

        {/* Valoración: subbloque dentro de la misma sección de propietarios */}
        <Reveal className="mt-16 grid gap-6 border-t border-white/15 pt-10 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow text-white/55">{t.valuation.eyebrow}</p>
            <h3 id="valoracion-titulo" className="font-display mt-3 text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.02] font-semibold tracking-[-0.02em]">
              {t.valuation.title}
            </h3>
          </div>
          <div className="lg:col-span-7">
            <p className="max-w-xl text-[1.02rem] leading-relaxed text-white/75">{t.valuation.subtitle}</p>
            <p className="mt-3 text-[0.85rem] text-white/50">
              {t.valuation.criteriaTitle}: {t.valuation.criteria.join(' · ').toLowerCase()}.
            </p>
            <ButtonLink to="/valoracion" size="lg" variant="light" arrow className="mt-7">
              {t.valuation.cta}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Servicios (índice con imagen que cambia al pasar)                    */
/* ------------------------------------------------------------------ */

const serviceHref = (id: string) => (id === 'personal-shopper' ? '/personal-shopper' : `/servicios#${id}`);

/**
 * Foto de cada tarjeta de servicio en móvil: la miniatura (-sm) cuando existe.
 * «Promoción» usa otra foto del mismo inmueble (ref. 64-jm) porque la suya ya aparece en la sección de propietarios
 */
const cardPhoto = (s: (typeof services)[number]) =>
  s.id === 'promocion' ? '/images/inmuebles/64-jm/04-sm.webp' : s.photo?.replace(/-lg\.webp$/, '-sm.webp');

export function ServicesTeaser() {
  const { t, pick } = useI18n();
  const [active, setActive] = useState(0);
  const current = services[active];
  return (
    <section aria-labelledby="servicios-titulo" className="bg-bone py-20 sm:py-24 lg:py-28">
      <div className="container-x">
        <SectionIntro
          id="servicios-titulo"
          title={t.home.servicesTitle}
          text={t.home.servicesText}
          aside={
            <ButtonLink to="/servicios" variant="outline" arrow>
              {t.home.servicesCta}
            </ButtonLink>
          }
        />
        {/* Móvil y tableta: una tarjeta con foto por servicio y solo el título, para que no se acumule tanto texto */}
        <ul className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:hidden">
          {services.map((s, i) => (
            <li key={s.id} className={i === 0 ? 'col-span-2' : undefined}>
              <Link
                to={serviceHref(s.id)}
                className="group flex h-full flex-col overflow-hidden rounded-[4px] bg-white ring-1 ring-ink/10 transition-shadow duration-300 hover:shadow-[0_8px_24px_-12px_rgb(0_0_0/0.25)]"
              >
                <span className={`relative block overflow-hidden bg-sand ${i === 0 ? 'h-40 sm:h-36' : 'h-28 sm:h-36'}`}>
                  {/* Flecha sobre la foto: deja todo el ancho de la tarjeta para el título */}
                  <span className="absolute right-2 top-2 z-10 grid size-7 place-items-center rounded-[3px] bg-white/95 text-brand shadow-sm" aria-hidden>
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                  {cardPhoto(s) && (
                    <img
                      src={cardPhoto(s)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${
                        s.photo?.includes('javier-banner') ? 'object-[70%_30%]' : ''
                      }`}
                    />
                  )}
                </span>
                <span className="flex-1 p-3.5 text-[0.95rem] leading-snug font-semibold transition-colors group-hover:text-brand">{pick(s.title)}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-12 hidden gap-16 lg:grid lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="sticky top-28 aspect-[4/5] overflow-hidden bg-sand">
              <AnimatePresence initial={false}>
                <motion.img
                  key={current.photo}
                  src={current.photo}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
              </AnimatePresence>
            </div>
          </div>
          <ul className="border-t border-ink/15 lg:col-span-7">
            {services.map((s, i) => (
              <li key={s.id} className="border-b border-ink/15">
                <Link
                  to={serviceHref(s.id)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group grid grid-cols-[1fr_auto] items-start gap-6 py-6 sm:py-7"
                >
                  <span>
                    <span className="font-display block text-[1.45rem] leading-[1.1] font-semibold transition-colors group-hover:text-brand sm:text-[1.7rem]">
                      {pick(s.title)}
                    </span>
                    <span className="mt-2 line-clamp-2 max-w-xl text-[0.95rem] leading-relaxed text-ink-2/70">
                      {pick(s.lead)}
                    </span>
                  </span>
                  <ArrowRight className="mt-2 size-5 text-ink/40 transition-[color,transform] duration-300 group-hover:translate-x-1 group-hover:text-brand" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Javier                                                               */
/* ------------------------------------------------------------------ */

export function JavierIntro() {
  const { t, pick } = useI18n();
  const first = aboutChapters[0];
  return (
    <section aria-labelledby="javier-titulo" className="py-20 sm:py-24 lg:py-32">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <RevealImage src="/images/marca/javier-1.webp" alt="Javier Marín Juez" className="aspect-[4/5] w-full max-w-[30rem]" />
        </div>
        <div className="flex flex-col justify-center lg:col-span-7">
          <Reveal>
            <p className="eyebrow text-muted">{t.home.javierEyebrow}</p>
            <h2 id="javier-titulo" className={`${h2} mt-3 max-w-[16ch]`}>
              {t.home.javierTitle.join(' ')}
            </h2>
            <p className="mt-6 max-w-xl text-[1.06rem] leading-relaxed text-ink-2/85">{pick(first.lead)}</p>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-ink-2/70">{pick(first.body)[0]}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <blockquote className="mt-10 border-l-2 border-brand pl-6">
              <p className="font-display text-[1.4rem] leading-[1.25] font-medium sm:text-[1.65rem]">«{t.home.javierQuote}»</p>
              <footer className="mt-3 text-[0.85rem] text-muted">
                {company.agent} · {t.contact.licence}
              </footer>
            </blockquote>
          </Reveal>
          <ol className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6 sm:grid-cols-4">
            {timeline.map((s, i) => (
              <Reveal as="li" key={i} delay={i * 0.05}>
                <p className="font-display text-[1.3rem] font-semibold text-ink">{pick(s.year)}</p>
                <p className="mt-1 text-[0.82rem] leading-snug text-muted">{pick(s.text)}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="mt-10">
            <ButtonLink to="/sobre-javier" variant="dark" arrow>
              {t.home.javierCta}
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Vendidos                                                             */
/* ------------------------------------------------------------------ */

export function SoldCard({ p, dark = true }: { p: Property; dark?: boolean }) {
  const { t, lang } = useI18n();
  const photo = p.media.photos[0];
  const specs = [
    p.surface.built ? `${formatNumber(p.surface.built, lang)} m²` : null,
    p.rooms.bedrooms ? `${p.rooms.bedrooms} ${t.common.rooms}` : null,
    p.rooms.bathrooms ? `${p.rooms.bathrooms} ${lang === 'en' ? (p.rooms.bathrooms === 1 ? 'bath' : 'baths') : p.rooms.bathrooms === 1 ? 'baño' : 'baños'}` : null,
  ].filter(Boolean);
  return (
    <Link to={propertyPath(p)} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-2">
        {photo && (
          <img
            src={photo.thumb}
            alt={propertyTitle(p, t)}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
          />
        )}
        <span className="absolute left-3 top-3 rounded-[2px] bg-white px-2 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink">
          {t.status[p.status]}
        </span>
      </div>
      <p className={`mt-4 text-[0.98rem] font-semibold leading-snug ${dark ? 'text-white' : 'text-ink'} group-hover:text-brand`}>{typeLabel(p, t)} · {placeLabel(p)}</p>
      <p className={`mt-1 text-[0.85rem] ${dark ? 'text-white/60' : 'text-muted'}`}>
        {specs.join(' · ')}
      </p>
      <p className={`num mt-1 text-[0.75rem] ${dark ? 'text-white/45' : 'text-muted'}`}>
        {t.common.ref} {p.ref}
      </p>
    </Link>
  );
}

export function SoldStrip() {
  const { t } = useI18n();
  const sold = closedProperties();
  if (!sold.length) return null;
  return (
    <section aria-labelledby="vendidos-titulo" className="bg-ink py-20 text-white sm:py-24">
      <div className="container-x">
        <SectionIntro
          id="vendidos-titulo"
          dark
          eyebrow={t.sold.eyebrow}
          title={t.sold.title}
          text={t.sold.text}
          aside={
            <ButtonLink to="/vendidos" variant="ghost-light" arrow>
              {t.sold.cta}
            </ButtonLink>
          }
        />
        <ul className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {sold.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 0.06} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <SoldCard p={p} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Contacto                                                             */
/* ------------------------------------------------------------------ */

export function ContactDetails({ dark = false }: { dark?: boolean }) {
  const { t } = useI18n();
  const { address } = company;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.street}, ${address.postalCode} ${address.city}`)}`;
  const item = 'group flex items-start gap-4 border-b py-5 transition-colors';
  const border = dark ? 'border-white/15 hover:text-white' : 'border-line hover:text-brand';
  const label = `text-[0.72rem] font-semibold uppercase tracking-[0.14em] ${dark ? 'text-white/50' : 'text-muted'}`;
  return (
    <ul className={`border-t ${dark ? 'border-white/15' : 'border-line'}`}>
      <li>
        <a href={company.phoneHref} className={`${item} ${border}`}>
          <Phone className="mt-1 size-4 shrink-0 text-brand" />
          <span>
            <span className={label}>{t.contact.phone}</span>
            <span className="num mt-1 block text-[1.25rem] font-semibold">{company.phone}</span>
          </span>
        </a>
      </li>
      <li>
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={`${item} ${border}`}>
          <WhatsappIcon className="mt-1 size-4 shrink-0 text-brand" />
          <span>
            <span className={label}>{t.common.whatsapp}</span>
            <span className="num mt-1 block text-[1.25rem] font-semibold">{company.phone}</span>
          </span>
        </a>
      </li>
      <li>
        <a href={`mailto:${company.email}`} className={`${item} ${border}`}>
          <Mail className="mt-1 size-4 shrink-0 text-brand" />
          <span className="min-w-0">
            <span className={label}>{t.contact.email}</span>
            <span className="mt-1 block break-all text-[1.05rem] font-semibold">{company.email}</span>
          </span>
        </a>
      </li>
      <li>
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={`${item} ${border}`}>
          <MapPin className="mt-1 size-4 shrink-0 text-brand" />
          <span>
            <span className={label}>{t.contact.address}</span>
            <span className="mt-1 block text-[1.05rem] font-semibold">
              {address.street}, {address.postalCode} {address.city}
            </span>
          </span>
        </a>
      </li>
    </ul>
  );
}

export function ContactSection({ headingAs = 'h2' }: { headingAs?: 'h1' | 'h2' }) {
  const { t } = useI18n();
  const Heading = headingAs;
  return (
    <section id="contacto" aria-labelledby="contacto-titulo" className="py-20 sm:py-24 lg:py-28">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow text-muted">{t.contact.eyebrow}</p>
            <Heading id="contacto-titulo" className={`${h2} mt-3 max-w-[14ch]`}>
              {t.contact.title}
            </Heading>
            <p className="mt-6 max-w-md text-[1.04rem] leading-relaxed text-ink-2/80">{t.contact.text}</p>
          </Reveal>
          <div className="mt-10">
            <ContactDetails />
          </div>
          <div className="mt-8 flex items-center gap-4">
            <img src="/images/marca/javier-1.webp" alt="" loading="lazy" className="size-14 rounded-full object-cover" />
            <p className="text-[0.88rem] leading-snug text-muted">
              <span className="block font-semibold text-ink">{company.agent}</span>
              {t.contact.licence}
            </p>
          </div>
        </div>
        <Reveal className="lg:col-span-7" delay={0.1}>
          <div className="border-t-2 border-ink pt-7 lg:pt-8">
            <h3 className="font-display text-[1.6rem] font-semibold">{t.contact.formTitle}</h3>
            <div className="mt-6">
              <ContactForm mode="general" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
