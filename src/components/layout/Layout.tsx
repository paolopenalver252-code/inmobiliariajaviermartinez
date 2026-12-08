import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { whatsappUrl } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { WhatsappIcon } from '../ui/Button';
import { Footer } from './Footer';
import { Header } from './Header';

/** Rutas cuya cabecera arranca superpuesta sobre una fotografía a pantalla completa */
const OVERLAY = new Set(['/', '/vender', '/servicios', '/valoracion', '/personal-shopper']);

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

export function Layout() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const overlay = OVERLAY.has(pathname);
  const isProperty = pathname.startsWith('/inmuebles/');
  return (
    <MotionConfig reducedMotion="user">
      <ScrollManager />
      <Header overlay={overlay} />
      <main id="contenido" className={overlay ? '' : 'pt-[4.5rem]'}>
        <Outlet />
      </main>
      <Footer />
      {/* Hueco bajo el pie para que la barra fija de la ficha (solo móvil) no tape su última línea */}
      {isProperty && <div aria-hidden className="h-[calc(4.6rem+env(safe-area-inset-bottom))] bg-ink lg:hidden" />}
      {!isProperty && (
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t.common.whatsapp} · Javier Marín`}
          className="fixed bottom-5 right-5 z-30 grid size-12 place-items-center rounded-[4px] bg-[#25D366] text-white shadow-[0_2px_8px_-2px_rgb(0_0_0/0.3)] transition-colors duration-300 hover:bg-[#1fb857]"
        >
          <WhatsappIcon className="size-7" />
        </a>
      )}
    </MotionConfig>
  );
}
