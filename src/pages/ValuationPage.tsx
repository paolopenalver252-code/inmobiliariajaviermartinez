import { ButtonLink } from '../components/ui/Button';
import { PageHero } from '../components/ui/PageHero';
import { ValuationBlock } from '../components/valuation/ValuationSections';
import { useI18n } from '../i18n/I18nProvider';
import { agentJsonLd, useSeo } from '../lib/seo';

/** Página independiente de valoración gratuita (la gratuidad está confirmada en la web original) */
export default function ValuationPage() {
  const { t } = useI18n();
  useSeo({
    title: t.seo.valuation,
    description: t.seo.valuationDesc,
    image: '/images/inmuebles/64-jm/02-lg.webp',
    jsonLd: { ...agentJsonLd, makesOffer: { '@type': 'Offer', name: t.valuation.eyebrow, price: 0, priceCurrency: 'EUR' } },
  });
  return (
    <>
      <PageHero
        eyebrow={t.valuation.eyebrow}
        title={t.valuation.titleLines}
        text={t.valuation.subtitle}
        image="/images/inmuebles/64-jm/02-lg.webp"
        credit="Ref. 64-jm · Alcuéscar"
      >
        <ButtonLink to="/valoracion#formulario" size="lg" arrow>
          {t.valuation.cta}
        </ButtonLink>
      </PageHero>
      <ValuationBlock id="formulario" eyebrow={t.valuation.blockEyebrow} title={t.valuation.blockTitle} />
    </>
  );
}
