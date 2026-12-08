import { ContactSection } from '../components/home/HomeSections';
import { useI18n } from '../i18n/I18nProvider';
import { agentJsonLd, useSeo } from '../lib/seo';

export default function ContactPage() {
  const { t } = useI18n();
  useSeo({ title: t.seo.contact, description: t.seo.contactDesc, jsonLd: { ...agentJsonLd, '@type': ['RealEstateAgent', 'LocalBusiness'] } });
  return <ContactSection headingAs="h1" />;
}
