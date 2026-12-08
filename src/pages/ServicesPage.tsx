import { ArrowDownRight, Check, Phone } from 'lucide-react';
import { ButtonLink, WhatsappIcon } from '../components/ui/Button';
import { Reveal, RevealImage } from '../components/ui/motion';
import { PageHero } from '../components/ui/PageHero';
import { company, services, whatsappUrl } from '../data/company';
import { useI18n } from '../i18n/I18nProvider';
import { agentJsonLd, useSeo } from '../lib/seo';

/** Servicios reales en composiciones editoriales alternas */
export default function ServicesPage() {
  const { t, pick } = useI18n();
  useSeo({
    title: t.seo.services,
    description: t.seo.servicesDesc,
    image: '/images/marca/javier-banner.webp',
    jsonLd: {
      ...agentJsonLd,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: t.nav.services,
        itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: pick(s.title), description: pick(s.lead) } })),
      },
    },
  });

  return (
    <>
      <PageHero
        eyebrow={t.servicesPage.eyebrow}
        title={t.servicesPage.title}
        text={t.servicesPage.intro}
        image="/images/marca/javier-banner.webp"
        imageClassName="object-[68%_25%]"
      />

      {/* Índice */}
      {/* En móvil el índice se desliza en horizontal: el degradado indica que hay más a la derecha */}
      <nav
        aria-label={t.servicesPage.index}
        className="relative border-b border-line bg-white after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-12 after:bg-gradient-to-l after:from-white after:to-transparent lg:after:hidden"
      >
        <ol className="container-x no-scrollbar flex gap-8 overflow-x-auto py-5">
          {services.map((s) => (
            <li key={s.id} className="shrink-0">
              <a href={`#${s.id}`} className="text-[0.9rem] font-semibold text-ink-2 hover:text-brand">
                {pick(s.title)}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {services.map((s, i) => {
        const reverse = i % 2 === 1;
        const points = s.points ? pick(s.points) : [];
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titulo`} className={`scroll-mt-20 py-20 sm:py-24 lg:py-28 ${i % 2 ? 'bg-bone' : ''}`}>
            <div className="container-x grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
              <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                {s.photo && (
                  <RevealImage
                    src={s.photo}
                    alt=""
                    parallax={6}
                    className={`w-full ${s.photo.includes('javier-banner') ? 'aspect-[16/10]' : s.photo.includes('/marca/') ? 'aspect-[4/5] max-w-md' : 'aspect-[4/3]'}`}
                    imgClassName={s.photo.includes('javier-banner') ? 'object-[70%_30%]' : ''}
                  />
                )}
              </div>
              <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''} lg:pt-6`}>
                <Reveal>
                  <h2 id={`${s.id}-titulo`} className="font-display font-semibold leading-[1.02] tracking-[-0.02em] text-[clamp(2rem,3.6vw,3.1rem)]">
                    {pick(s.title)}
                  </h2>
                </Reveal>
                <Reveal delay={0.1}>
                  <p className="mt-6 text-[1.08rem] leading-relaxed text-ink-2/85">{pick(s.lead)}</p>
                </Reveal>
                {points.length > 0 && (
                  <ul className="mt-8 border-t border-ink/15">
                    {points.map((pt, k) => (
                      <Reveal as="li" key={pt} delay={k * 0.03} className="flex gap-3 border-b border-ink/15 py-3.5 text-[0.97rem] leading-snug">
                        <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                        <span>{pt}</span>
                      </Reveal>
                    ))}
                  </ul>
                )}
                {s.cta && (
                  <Reveal className="mt-9">
                    <ButtonLink to={s.cta.to} variant={i === 0 ? 'primary' : 'dark'} arrow>
                      {pick(s.cta.label)}
                    </ButtonLink>
                  </Reveal>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* Cierre */}
      <section className="bg-ink py-20 text-white sm:py-24">
        <div className="container-x flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow text-white/60">{t.contact.eyebrow}</p>
            <h2 className="font-display font-semibold leading-[1.02] tracking-[-0.02em] mt-3 max-w-[16ch] text-[clamp(2rem,3.6vw,3.1rem)]">{t.contact.title}</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to={company.phoneHref} size="lg" icon={<Phone className="size-4" />}>
              {company.phone}
            </ButtonLink>
            <ButtonLink to={whatsappUrl()} size="lg" variant="ghost-light" icon={<WhatsappIcon />}>
              {t.common.whatsapp}
            </ButtonLink>
            <ButtonLink to="/contacto" size="lg" variant="ghost-light" icon={<ArrowDownRight className="size-4" />}>
              {t.nav.contact}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
