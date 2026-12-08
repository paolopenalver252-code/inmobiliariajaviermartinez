import { SoldCard } from '../components/home/HomeSections';
import { ButtonLink } from '../components/ui/Button';
import { Reveal } from '../components/ui/motion';
import { PlainHeader } from '../components/ui/PageHero';
import { useI18n } from '../i18n/I18nProvider';
import { useSeo } from '../lib/seo';
import { closedProperties } from '../services/catalog/repository';

/** Operaciones cerradas: separadas del catálogo principal */
export default function SoldPage() {
  const { t } = useI18n();
  const sold = closedProperties();
  useSeo({ title: t.seo.sold, description: t.sold.text });
  return (
    <>
      <PlainHeader eyebrow={t.sold.eyebrow} title={[t.sold.title]} text={t.sold.text} />
      <section className="container-x py-14 sm:py-20">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {sold.map((p, i) => (
            <Reveal as="li" key={p.id} delay={(i % 3) * 0.06}>
              <SoldCard p={p} dark={false} />
            </Reveal>
          ))}
        </ul>
        <div className="mt-16 flex flex-wrap gap-3 border-t border-line pt-10">
          <ButtonLink to="/inmuebles" arrow>
            {t.favorites.emptyCta}
          </ButtonLink>
          <ButtonLink to="/vender" variant="outline">
            {t.owners.cta}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
