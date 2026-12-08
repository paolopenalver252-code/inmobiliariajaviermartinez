import { CalendarDays, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { company, whatsappUrl } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { formatPrice } from '../../lib/format';
import { propertyTitle } from '../../lib/property';
import type { Property } from '../../services/catalog/types';
import { ContactForm } from '../forms/ContactForm';
import { WhatsappIcon } from '../ui/Button';

/** Panel lateral de contacto de la ficha (fijo durante el scroll en escritorio) */
export function ContactPanel({ p, priceSlot, onVisit }: { p: Property; priceSlot?: ReactNode; onVisit?: () => void }) {
  const { t, lang } = useI18n();
  const title = propertyTitle(p, t);
  const closed = p.status === 'vendido' || p.status === 'alquilado';
  const outline = 'inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-ink/20 text-[0.88rem] font-semibold transition-colors hover:border-ink';

  return (
    <div className="border border-line bg-white">
      <div className="border-b border-line p-6">
        <p className={`num font-display text-[2.4rem] leading-none font-semibold ${closed ? 'text-ink/50 line-through decoration-1' : ''}`}>{formatPrice(p, lang)}</p>
        {p.price.previous && !closed && (
          <p className="num mt-1 text-[0.9rem] text-muted">
            <span className="line-through">{formatPrice({ ...p, price: { ...p.price, current: p.price.previous } }, lang)}</span>
          </p>
        )}
        <p className="num mt-2 text-[0.8rem] uppercase tracking-[0.12em] text-muted">
          {t.common.reference} {p.ref}
        </p>
        {priceSlot}
      </div>
      <div className="p-6">
        <h2 className="font-display text-[1.45rem] font-semibold leading-tight">{t.property.contactTitle}</h2>
        <div className="mt-4 flex items-center gap-3">
          <img src="/images/marca/javier-1.webp" alt="Javier Marín" className="size-12 rounded-full object-cover object-top" loading="lazy" />
          <div className="text-[0.88rem] leading-tight">
            <p className="font-semibold">Javier Marín</p>
            <p className="text-muted">{t.property.contactSubtitle}</p>
          </div>
        </div>
        {onVisit && (
          <div className="mt-5">
            <button
              type="button"
              onClick={onVisit}
              aria-haspopup="dialog"
              className="group inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-[3px] bg-brand text-[1rem] font-semibold text-white transition-colors hover:bg-brand-600"
            >
              <CalendarDays className="size-[1.15rem]" />
              {t.visit.cta}
            </button>
            <p className="mt-2 text-center text-[0.78rem] text-muted">{t.visit.hint}</p>
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={whatsappUrl(t.property.waMessage(title, p.ref))} target="_blank" rel="noopener noreferrer" className={outline}>
            <WhatsappIcon className="size-4" />
            {t.common.whatsapp}
          </a>
          <a href={company.phoneHref} className={outline}>
            <Phone className="size-4" />
            {t.common.call}
          </a>
        </div>
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="mb-4 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">{t.property.requestInfo}</h3>
          <ContactForm compact mode="info" subject={`${title} · Ref. ${p.ref}`} defaultMessage={t.forms.defaultInfo(title, p.ref)} />
        </div>
      </div>
    </div>
  );
}
