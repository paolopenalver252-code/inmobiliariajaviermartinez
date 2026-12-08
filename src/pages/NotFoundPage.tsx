import { useI18n } from '../i18n/I18nProvider';
import { ButtonLink } from '../components/ui/Button';
import { useSeo } from '../lib/seo';

export default function NotFoundPage({ property = false }: { property?: boolean }) {
  const { t } = useI18n();
  const title = property ? t.property.notFoundTitle : t.notFound.title;
  useSeo({ title });
  return (
    <section className="container-x flex min-h-[60svh] flex-col items-start justify-center py-24">
      <p className="num text-[0.85rem] font-semibold text-brand">404</p>
      <h1 className="font-display mt-3 text-[clamp(2.4rem,6vw,4.5rem)] leading-[1] font-semibold">{title}</h1>
      <p className="mt-5 max-w-md text-[1.05rem] text-ink-2/80">{property ? t.property.notFoundText : t.notFound.text}</p>
      <div className="mt-9 flex flex-wrap gap-3">
        {property && (
          <ButtonLink to="/inmuebles" arrow>
            {t.favorites.emptyCta}
          </ButtonLink>
        )}
        <ButtonLink to="/" variant={property ? 'outline' : 'primary'}>
          {t.notFound.cta}
        </ButtonLink>
      </div>
    </section>
  );
}
