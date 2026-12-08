import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useMediaQuery } from '../../lib/hooks';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Panel modal: lateral en escritorio y hoja inferior en móvil.
 * Bloquea el scroll del fondo, cierra con Escape, retiene el foco y lo devuelve al cerrar.
 */
export function Drawer({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  width = 'sm:w-[34rem]',
  bodyClass = 'overflow-y-auto overscroll-contain px-5 py-6 sm:px-6',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
  /** Desplazamiento y márgenes del cuerpo (un mapa lo ocupa sin márgenes) */
  bodyClass?: string;
}) {
  const { t } = useI18n();
  const titleId = useId();
  const desktop = useMediaQuery('(min-width: 640px)');
  const hidden = desktop ? { x: '100%', y: 0 } : { x: 0, y: '100%' };
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !panelRef.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }));
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <motion.div className="absolute inset-0 bg-ink/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            className={`absolute inset-x-0 bottom-0 flex max-h-[94svh] flex-col bg-white outline-none sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none ${width}`}
            initial={hidden}
            animate={{ x: 0, y: 0 }}
            exit={hidden}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div className="min-w-0">
                {eyebrow && <p className="eyebrow text-muted">{eyebrow}</p>}
                <h2 id={titleId} className="font-display truncate text-[1.5rem] font-semibold">
                  {title}
                </h2>
              </div>
              <button type="button" onClick={onClose} aria-label={t.common.close} className="grid size-10 shrink-0 place-items-center rounded-[3px] hover:bg-bone">
                <X className="size-5" />
              </button>
            </div>
            <div className={`min-h-0 flex-1 ${bodyClass}`}>{children}</div>
            {footer && <div className="border-t border-line px-5 py-4 sm:px-6">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
