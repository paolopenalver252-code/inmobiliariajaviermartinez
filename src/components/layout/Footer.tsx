import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { company, whatsappUrl } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { WhatsappIcon } from '../ui/Button';
import { Logo } from './Header';

export function Footer() {
  const { t, pick } = useI18n();
  const year = new Date().getFullYear();
  const explore = [
    { to: '/comprar', label: t.nav.buy },
    { to: '/alquilar', label: t.nav.rent },
    { to: '/inmuebles', label: t.nav.catalog },
    { to: '/vendidos', label: t.nav.sold },
    { to: '/favoritos', label: t.nav.favorites },
    { to: '/integracion', label: t.integration.eyebrow },
  ];
  const companyLinks = [
    { to: '/vender', label: t.nav.sell },
    { to: '/valoracion', label: t.nav.valuation },
    { to: '/servicios', label: t.nav.services },
    { to: '/personal-shopper', label: 'Personal shopper' },
    { to: '/sobre-javier', label: t.nav.about },
    { to: '/contacto', label: t.nav.contact },
  ];

  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-14 pb-10 pt-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo light className="h-16 w-auto" />
          <p className="mt-6 max-w-xs text-[0.95rem] leading-relaxed text-white/60">{pick(company.tagline)}. {t.contact.licence}.</p>
          <div className="mt-8 flex gap-3">
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid size-11 place-items-center rounded-[3px] border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-ink">
              <WhatsappIcon className="size-[1.1rem]" />
            </a>
            <a href={company.phoneHref} aria-label={t.common.call} className="grid size-11 place-items-center rounded-[3px] border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-ink">
              <Phone className="size-4" />
            </a>
            <a href={`mailto:${company.email}`} aria-label={t.common.email} className="grid size-11 place-items-center rounded-[3px] border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-ink">
              <Mail className="size-4" />
            </a>
          </div>
        </div>

        <nav aria-label={t.footer.explore} className="lg:col-span-2">
          <h2 className="eyebrow text-white/40">{t.footer.explore}</h2>
          <ul className="mt-5 space-y-3 text-[0.95rem]">
            {explore.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="link-underline text-white/80 hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t.footer.company} className="lg:col-span-2">
          <h2 className="eyebrow text-white/40">{t.footer.company}</h2>
          <ul className="mt-5 space-y-3 text-[0.95rem]">
            {companyLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="link-underline text-white/80 hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="not-italic lg:col-span-4">
          <h2 className="eyebrow text-white/40">{t.nav.contact}</h2>
          <ul className="mt-5 space-y-4 text-[0.95rem]">
            <li>
              <a href={company.phoneHref} className="font-display text-[1.9rem] font-semibold leading-none text-white hover:text-brand">
                {company.phone}
              </a>
            </li>
            <li className="flex gap-3 text-white/80">
              <Mail className="mt-0.5 size-4 shrink-0 text-white/40" />
              <a href={`mailto:${company.email}`} className="link-underline break-all hover:text-white">
                {company.email}
              </a>
            </li>
            <li className="flex gap-3 text-white/80">
              <MapPin className="mt-0.5 size-4 shrink-0 text-white/40" />
              <span>
                {company.address.street}
                <br />
                {company.address.postalCode} {company.address.city}
              </span>
            </li>
          </ul>
        </address>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-6 text-[0.8rem] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {t.footer.rights} · {t.contact.licence}
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li>
              <a href={company.legal.privacy} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {t.footer.privacy}
              </a>
            </li>
            <li>
              <a href={company.legal.cookies} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {t.footer.cookies}
              </a>
            </li>
            <li>
              <a href={company.legal.notice} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {t.footer.notice}
              </a>
            </li>
          </ul>
        </div>
        {/* Margen inferior para que el botón flotante de WhatsApp no tape los enlaces legales */}
        <p className="container-x pb-24 text-[0.72rem] text-white/30">{t.footer.demo}</p>
      </div>
    </footer>
  );
}
