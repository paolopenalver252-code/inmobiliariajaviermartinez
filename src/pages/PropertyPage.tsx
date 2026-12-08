import { ArrowLeft, Bath, BedDouble, Building2, CalendarDays, Check, ChevronRight, ExternalLink, Layers, Maximize2, Phone, Ruler, Share2, Sparkles } from 'lucide-react';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FinanceProvider } from '../components/finance/FinanceContext';
import { MortgageCalculator } from '../components/finance/MortgageCalculator';
import { PurchaseCostsPanel } from '../components/finance/PurchaseCostsPanel';
import { ContactPanel } from '../components/property/ContactPanel';
import { EnergyCertificate } from '../components/property/EnergyCertificate';
import { PropertyGallery } from '../components/property/Gallery';
import { PdfButton } from '../components/property/PdfButton';
import { VisitDrawer } from '../components/property/VisitRequest';
import { FavoriteButton, PropertyCard, StatusBadge } from '../components/property/PropertyCard';
import { translateCondition } from '../components/search/FilterFields';
import { ButtonLink, WhatsappIcon } from '../components/ui/Button';
import { Reveal } from '../components/ui/motion';
import { company, whatsappUrl } from '../data/company';
import { translateFeature } from '../i18n/features';
import { useI18n } from '../i18n/I18nProvider';
import { formatEuro, formatNumber, formatPrice } from '../lib/format';
import { useFitSticky } from '../lib/hooks';
import { locationLine, propertyTitle, typeLabel } from '../lib/property';
import { useSeo } from '../lib/seo';
import { propertyBySlug, relatedProperties } from '../services/catalog/repository';
import type { Property } from '../services/catalog/types';
import NotFoundPage from './NotFoundPage';

const PropertyMap = lazy(() => import('../components/map/PropertyMap'));

function Block({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-line pt-10" aria-labelledby={id ? `${id}-t` : undefined}>
      <h2 id={id ? `${id}-t` : undefined} className="font-display text-[1.75rem] leading-tight font-semibold sm:text-[2rem]">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function KeyFacts({ p }: { p: Property }) {
  const { t, lang } = useI18n();
  const facts = [
    p.surface.built !== null && { icon: Maximize2, value: `${formatNumber(p.surface.built, lang)} m²`, label: t.property.built },
    p.surface.usable !== null && { icon: Ruler, value: `${formatNumber(p.surface.usable, lang)} m²`, label: t.property.usable },
    p.rooms.bedrooms !== null && { icon: BedDouble, value: String(p.rooms.bedrooms), label: t.common.bedrooms },
    p.rooms.bathrooms !== null && { icon: Bath, value: String(p.rooms.bathrooms), label: t.common.bathrooms },
    p.floor !== null && { icon: Layers, value: `${p.floor}ª`, label: t.property.floor },
    p.surface.plot !== null && p.type === 'Casa' && { icon: Building2, value: `${formatNumber(p.surface.plot, lang)} m²`, label: t.property.plot },
    p.condition && { icon: Sparkles, value: translateCondition(p.condition, lang === 'en'), label: t.property.condition },
  ].filter(Boolean) as { icon: typeof Bath; value: string; label: string }[];
  // Con 3 o 6 datos, tres columnas: así no queda una fila a medias
  const lgCols = facts.length % 3 === 0 && facts.length % 4 !== 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4';
  return (
    <dl className={`grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 ${lgCols}`} aria-label={t.property.keyFacts}>
      {facts.map(({ icon: Icon, value, label }) => (
        <div key={label} className="flex flex-col border-b border-r border-line p-4 sm:p-5">
          <Icon className="size-5 text-brand" strokeWidth={1.6} aria-hidden />
          <dt className="order-2 mt-1.5 text-[0.8rem] text-muted">{label}</dt>
          <dd className="num font-display order-1 mt-3 text-[1.45rem] leading-none font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ShareButton({ title }: { title: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        const url = window.location.href;
        try {
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            setDone(true);
            setTimeout(() => setDone(false), 2000);
          }
        } catch {
          /* compartir cancelado */
        }
      }}
      className="inline-flex h-10 items-center gap-2 rounded-[3px] border border-line bg-white px-4 text-[0.85rem] font-semibold hover:border-ink"
    >
      <Share2 className="size-4" />
      {done ? t.property.shared : t.property.share}
    </button>
  );
}

export default function PropertyPage() {
  const { slug = '' } = useParams();
  const p = propertyBySlug(slug);
  if (!p) return <NotFoundPage property />;
  return <PropertyView key={p.id} p={p} />;
}

function PropertyView({ p }: { p: Property }) {
  const { t, lang } = useI18n();
  const title = propertyTitle(p, t);
  const closed = p.status === 'vendido' || p.status === 'alquilado';
  const isSale = p.operation === 'venta';
  const showFinance = isSale && !closed && !!p.purchaseCosts;
  // Solo los inmuebles disponibles admiten solicitudes de visita
  const canVisit = p.status === 'disponible';
  const [visitOpen, setVisitOpen] = useState(false);
  const asideRef = useFitSticky<HTMLDivElement>(96);
  const related = relatedProperties(p, 3);
  const backTo = isSale ? '/comprar' : '/alquilar';
  const description = (lang === 'en' && p.description.en) || p.description.es || [];

  useSeo({
    title: `${title} · ${formatPrice(p, lang)} · Ref. ${p.ref}`,
    description: `${title}. ${[p.surface.built && `${p.surface.built} m²`, p.rooms.bedrooms && `${p.rooms.bedrooms} ${t.common.bedrooms.toLowerCase()}`, p.rooms.bathrooms && `${p.rooms.bathrooms} ${t.common.bathrooms.toLowerCase()}`]
      .filter(Boolean)
      .join(', ')}. ${(p.description.es?.[0] ?? '').slice(0, 120)}`,
    image: p.media.photos[0]?.src,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: title,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      image: p.media.photos.slice(0, 6).map((ph) => ph.src),
      identifier: p.ref,
      offers: { '@type': 'Offer', price: p.price.current, priceCurrency: 'EUR', availability: closed ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock' },
      address: { '@type': 'PostalAddress', addressLocality: p.location.municipality, addressRegion: p.location.province, addressCountry: 'ES' },
      floorSize: p.surface.built ? { '@type': 'QuantitativeValue', value: p.surface.built, unitCode: 'MTK' } : undefined,
      numberOfRooms: p.rooms.bedrooms ?? undefined,
    },
  });

  const content = (
    <div className="container-x pb-24">
      {/* Migas y cabecera */}
      <nav aria-label={t.property.breadcrumbs} className="flex flex-wrap items-center gap-1.5 pt-6 text-[0.8rem] text-muted">
        <Link to="/" className="hover:text-ink">
          {t.nav.home}
        </Link>
        <ChevronRight className="size-3.5" />
        <Link to={closed ? '/vendidos' : backTo} className="hover:text-ink">
          {closed ? t.nav.sold : isSale ? t.nav.buy : t.nav.rent}
        </Link>
        <ChevronRight className="size-3.5" />
        <Link to={`${backTo}?municipio=${encodeURIComponent(p.location.municipality)}`} className="hover:text-ink">
          {p.location.municipality}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-ink" aria-current="page">
          {t.common.ref} {p.ref}
        </span>
      </nav>

      <header className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge p={p} />
            <span className="num text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-muted">
              {t.common.ref} {p.ref}
            </span>
          </div>
          <h1 className="font-display mt-3 max-w-4xl text-[2.1rem] leading-[1.02] font-semibold sm:text-[3rem]">{title}</h1>
          <p className="mt-2 text-[1rem] text-ink-2">
            {locationLine(p)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PdfButton p={p} />
          <ShareButton title={title} />
          <FavoriteButton id={p.id} tone="dark" />
        </div>
      </header>

      {closed && (
        <div className="mt-6 flex flex-col gap-4 bg-ink p-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.95rem]">{t.property.soldBanner}</p>
          <ButtonLink to={`${backTo}?municipio=${encodeURIComponent(p.location.municipality)}`} variant="light" size="sm" arrow>
            {t.property.soldCta}
          </ButtonLink>
        </div>
      )}
      {p.status === 'reservado' && <p className="mt-6 border-l-2 border-ink bg-bone p-4 text-[0.92rem]">{t.property.reservedBanner}</p>}

      <div className="mt-8 -mx-5 sm:-mx-8 md:mx-0">
        <PropertyGallery photos={p.media.photos} title={title} />
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="space-y-12 lg:col-span-8">
          {/* Precio en móvil (en escritorio está en el panel lateral) */}
          <div className="lg:hidden">
            <p className={`num font-display text-[2.4rem] leading-none font-semibold ${closed ? 'text-ink/50' : ''}`}>{formatPrice(p, lang)}</p>
            {showFinance && (
              <div className="mt-4">
                <PurchaseCostsPanel />
              </div>
            )}
          </div>

          <KeyFacts p={p} />

          <Block id="descripcion" title={t.property.description}>
            {lang === 'en' && !p.description.en && <p className="mb-4 text-[0.85rem] italic text-muted">{t.property.descriptionOriginal}</p>}
            <div className="max-w-3xl space-y-4 text-[1.02rem] leading-[1.75] text-ink-2" lang={lang === 'en' && !p.description.en ? 'es' : undefined}>
              {description.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            {p.excerptOnly && <p className="mt-4 text-[0.85rem] text-muted">{t.property.excerptNote}</p>}
          </Block>

          {(p.features.property.length > 0 || p.features.building.length > 0 || p.features.extras.length > 0) && (
            <Block id="caracteristicas" title={t.property.features}>
              <div className="grid gap-10 sm:grid-cols-2 xl:grid-cols-3">
                {(['property', 'building', 'extras'] as const)
                  .filter((g) => p.features[g].length)
                  .map((g) => (
                    <div key={g}>
                      <h3 className="eyebrow text-muted">{t.property.groups[g]}</h3>
                      <ul className="mt-4 space-y-2.5 text-[0.95rem]">
                        {p.features[g].map((f) => (
                          <li key={f} className="flex gap-2.5">
                            <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={2.2} />
                            <span>{translateFeature(f, lang)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
              </div>
            </Block>
          )}

          <Block id="certificado" title={t.property.energy}>
            <EnergyCertificate energy={p.energy} />
            {p.documentation.length > 0 && (
              <div className="mt-10">
                <h3 className="eyebrow text-muted">{t.property.documentation}</h3>
                <dl className="mt-4 max-w-xl divide-y divide-line border-y border-line text-[0.93rem]">
                  {p.documentation.map((d) => (
                    <div key={d.label} className="flex justify-between gap-6 py-3">
                      <dt>{translateFeature(d.label, lang)}</dt>
                      <dd className="shrink-0 text-right font-medium whitespace-nowrap text-muted">{translateFeature(d.value, lang)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Block>

          {showFinance && (
            <div className="border-t border-line pt-10">
              <MortgageCalculator />
            </div>
          )}

          <Block id="ubicacion" title={t.property.location}>
            <p className="text-[1rem] font-semibold">
              {locationLine(p, ', ')}
            </p>
            {p.location.approx ? (
              <>
                <Suspense fallback={<div className="mt-5 h-[380px] animate-pulse bg-sand" />}>
                  <PropertyMap center={p.location.approx} className="mt-5 h-[380px] w-full" />
                </Suspense>
                <p className="mt-3 text-[0.82rem] text-muted">{t.property.locationApprox}</p>
              </>
            ) : (
              <p className="mt-2 text-[0.9rem] text-muted">{t.property.locationNone}</p>
            )}
          </Block>

          {p.source.url && !p.excerptOnly && (
            <p className="text-[0.8rem] text-muted">
              <a href={p.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-ink">
                <ExternalLink className="size-3.5" />
                {t.property.originalLink}
              </a>
            </p>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div ref={asideRef} className="lg:sticky lg:top-24">
            <ContactPanel
              p={p}
              onVisit={canVisit ? () => setVisitOpen(true) : undefined}
              priceSlot={showFinance ? <div className="mt-4 max-lg:hidden"><PurchaseCostsPanel /></div> : undefined}
            />
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-24 border-t border-line pt-14" aria-labelledby="similares">
          <div className="flex items-end justify-between gap-6">
            <h2 id="similares" className="font-display text-[2rem] leading-tight font-semibold sm:text-[2.6rem]">
              {t.property.similar}
            </h2>
            <Link to={backTo} className="hidden items-center gap-2 text-[0.9rem] font-semibold hover:text-brand sm:inline-flex">
              {t.common.seeAll}
              <ChevronRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <Reveal as="li" key={r.id}>
                <PropertyCard p={r} />
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-16">
        <Link to={backTo} className="inline-flex items-center gap-2 text-[0.9rem] font-semibold hover:text-brand">
          <ArrowLeft className="size-4" />
          {t.common.back}
        </Link>
      </div>

      {/* Barra de contacto fija en móvil: no tapa la galería y deja la visita a un toque */}
      {canVisit ? (
        <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
          <a href={company.phoneHref} aria-label={t.common.call} className="grid size-12 shrink-0 place-items-center rounded-[3px] border border-ink/20">
            <Phone className="size-[1.1rem]" />
          </a>
          <a
            href={whatsappUrl(t.property.waMessage(title, p.ref))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.common.whatsapp}
            className="grid size-12 shrink-0 place-items-center rounded-[3px] border border-ink/20"
          >
            <WhatsappIcon className="size-[1.1rem]" />
          </a>
          <button
            type="button"
            onClick={() => setVisitOpen(true)}
            aria-haspopup="dialog"
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[3px] bg-brand text-[0.95rem] font-semibold text-white"
          >
            <CalendarDays className="size-4" />
            {t.visit.ctaShort}
          </button>
        </div>
      ) : (
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-white/95 p-3 backdrop-blur-md lg:hidden">
          <a href={company.phoneHref} className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-ink/20 text-[0.9rem] font-semibold">
            <Phone className="size-4" />
            {t.common.call}
          </a>
          <a
            href={whatsappUrl(t.property.waMessage(title, p.ref))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] bg-brand text-[0.9rem] font-semibold text-white"
          >
            <WhatsappIcon />
            WhatsApp
          </a>
        </div>
      )}
      {canVisit && <VisitDrawer p={p} open={visitOpen} onClose={() => setVisitOpen(false)} />}
      <span className="sr-only">
        {typeLabel(p, t)} {formatEuro(p.price.current, lang)}
      </span>
    </div>
  );

  return showFinance ? <FinanceProvider property={p}>{content}</FinanceProvider> : content;
}
