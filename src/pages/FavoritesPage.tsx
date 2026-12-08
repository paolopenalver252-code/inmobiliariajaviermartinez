import { Heart } from 'lucide-react';
import { PropertyCard } from '../components/property/PropertyCard';
import { ButtonLink } from '../components/ui/Button';
import { PlainHeader } from '../components/ui/PageHero';
import { useI18n } from '../i18n/I18nProvider';
import { useFavorites } from '../lib/favorites';
import { useSeo } from '../lib/seo';
import { allProperties } from '../services/catalog/repository';

export default function FavoritesPage() {
  const { t } = useI18n();
  const ids = useFavorites();
  const list = allProperties().filter((p) => ids.includes(p.id));
  useSeo({ title: t.seo.favorites });
  return (
    <>
      <PlainHeader eyebrow={t.nav.favorites} title={[t.favorites.title]} text={t.favorites.text} />
      <section className="container-x py-14 sm:py-20">
        {list.length ? (
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <li key={p.id}>
                <PropertyCard p={p} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-6 border border-line p-8 sm:p-12">
            <Heart className="size-8 text-brand" />
            <p className="text-[1.1rem] font-medium">{t.favorites.empty}</p>
            <ButtonLink to="/inmuebles" arrow>
              {t.favorites.emptyCta}
            </ButtonLink>
          </div>
        )}
      </section>
    </>
  );
}
