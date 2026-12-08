import { Heart, Menu, Phone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { company, whatsappUrl } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { useFavorites } from '../../lib/favorites';
import { ButtonLink, WhatsappIcon } from '../ui/Button';

export function useScrolled(threshold = 40) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [threshold]);
  return scrolled;
}

export function Logo({ light = false, className = '' }: { light?: boolean; className?: string }) {
  return (
    <img
      src={light ? '/images/marca/logo-claro.png' : '/images/marca/logo.png'}
      alt="Javier Marín Inmobiliaria"
      width={150}
      height={127}
      className={className}
    />
  );
}

function LangSwitch({ light }: { light: boolean }) {
  const { lang, setLang } = useI18n();
  return (
    <div className={`flex items-center text-[0.78rem] font-semibold tracking-wide ${light ? 'text-white/70' : 'text-muted'}`} role="group" aria-label="Idioma / Language">
      {(['es', 'en'] as const).map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="mx-1.5 opacity-40">/</span>}
          <button
            type="button"
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            className={`uppercase transition-colors ${lang === l ? (light ? 'text-white' : 'text-ink') : light ? 'hover:text-white' : 'hover:text-ink'}`}
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}

export function Header({ overlay }: { overlay: boolean }) {
  const { t } = useI18n();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const favs = useFavorites();
  const transparent = overlay && !scrolled && !open;

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const links = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/comprar', label: t.nav.buy },
    { to: '/alquilar', label: t.nav.rent },
    { to: '/vender', label: t.nav.sell },
    { to: '/servicios', label: t.nav.services },
    { to: '/personal-shopper', label: t.nav.shopper },
    { to: '/sobre-javier', label: t.nav.about },
    { to: '/contacto', label: t.nav.contact },
  ];

  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2">
        {t.common.skip}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,height,box-shadow] duration-500 ease-[var(--ease-out-quart)] ${
          transparent ? 'h-24 border-b border-white/0 bg-transparent' : 'h-[4.5rem] border-b border-line bg-white/95 backdrop-blur-md'
        }`}
      >
        {transparent && <div aria-hidden className="pointer-events-none absolute inset-0 -bottom-10 bg-gradient-to-b from-black/45 to-transparent" />}
        <div className="container-x relative flex h-full items-center justify-between gap-6">
          <Link to="/" className="shrink-0" aria-label="Javier Marín Inmobiliaria — inicio">
            <Logo light={transparent} className={`w-auto transition-all duration-500 ${transparent ? 'h-14' : 'h-11'}`} />
          </Link>

          <nav aria-label="Principal" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end={l.end}
                    className={({ isActive }) =>
                      `relative px-3 py-2 text-[0.9rem] font-medium transition-colors ${transparent ? 'text-white/85 hover:text-white' : 'text-ink-2 hover:text-ink'} ${
                        isActive ? (transparent ? 'text-white!' : 'text-ink!') : ''
                      } after:absolute after:inset-x-3 after:-bottom-0.5 after:h-[2px] after:origin-left after:bg-brand after:transition-transform after:duration-300 ${
                        isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
                      }`
                    }
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-4 sm:gap-5">
            <div className="hidden sm:block">
              <LangSwitch light={transparent} />
            </div>
            <Link
              to="/favoritos"
              aria-label={`${t.nav.favorites} (${favs.length})`}
              className={`relative grid size-10 place-items-center rounded-[3px] transition-colors ${transparent ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-bone'}`}
            >
              <Heart className="size-[1.15rem]" strokeWidth={1.8} />
              {favs.length > 0 && (
                <span className="num absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-[2px] bg-brand px-1 text-[0.62rem] font-bold leading-4 text-white">{favs.length}</span>
              )}
            </Link>
            <ButtonLink to="/contacto" size="sm" className="hidden md:inline-flex">
              {t.nav.cta}
            </ButtonLink>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls={open ? 'menu-movil' : undefined}
              aria-label={t.common.menu}
              className={`grid size-10 place-items-center xl:hidden ${transparent ? 'text-white' : 'text-ink'}`}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-movil"
            // z-45: por encima de las barras fijas de la página (z-40, p. ej. «Concertar visita») y por debajo de la cabecera (z-50)
            className="fixed inset-0 z-[45] flex flex-col bg-white pt-[4.5rem] xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <nav aria-label="Menú móvil" className="container-x flex-1 overflow-y-auto py-8">
              <ul className="space-y-1">
                {links.map((l, i) => (
                  <motion.li key={l.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                    <NavLink
                      to={l.to}
                      end={l.end}
                      className={({ isActive }) => `font-display block py-2 text-[2.1rem] leading-tight font-semibold ${isActive ? 'text-brand' : 'text-ink'}`}
                    >
                      {l.label}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="container-x space-y-4 border-t border-line py-6">
              <LangSwitch light={false} />
              <div className="flex flex-wrap gap-3">
                <ButtonLink to={company.phoneHref} variant="dark" icon={<Phone className="size-4" />}>
                  {company.phone}
                </ButtonLink>
                <ButtonLink to={whatsappUrl()} variant="outline" icon={<WhatsappIcon />}>
                  WhatsApp
                </ButtonLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
