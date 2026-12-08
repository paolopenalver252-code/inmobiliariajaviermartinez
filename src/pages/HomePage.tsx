import { Hero } from '../components/home/Hero';
import { BuyRent, ContactSection, FeaturedCatalog, JavierIntro, OwnersCta, ServicesTeaser, SoldStrip } from '../components/home/HomeSections';
import { useI18n } from '../i18n/I18nProvider';
import { agentJsonLd, useSeo } from '../lib/seo';

/**
 * Portada. Orden: hero con el buscador integrado, catálogo destacado, comprar/alquilar, propietarios
 * (venta y valoración), servicios, Javier, vendidos y contacto. No hay sección de opiniones: la web
 * original no publica testimonios verificables.
 */
export default function HomePage() {
  const { t } = useI18n();
  useSeo({ title: t.seo.home, description: t.seo.homeDesc, image: '/images/inmuebles/143-jm/hero.webp', jsonLd: agentJsonLd });
  return (
    <>
      <Hero />
      <FeaturedCatalog />
      <BuyRent />
      <OwnersCta />
      <ServicesTeaser />
      <JavierIntro />
      <SoldStrip />
      <ContactSection />
    </>
  );
}
