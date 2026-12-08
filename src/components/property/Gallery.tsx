import { ChevronLeft, ChevronRight, Grid2x2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import type { Photo } from '../../services/catalog/types';

export function Lightbox({ photos, index, onClose, onIndex, title }: { photos: Photo[]; index: number; onClose: () => void; onIndex: (i: number) => void; title: string }) {
  const { t } = useI18n();
  const n = photos.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus();
    };
  }, [go, onClose]);

  useEffect(() => {
    thumbs.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  const ph = photos[index];
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex flex-col bg-[#0d0d0c] text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.property.gallery} — ${title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <p className="num text-[0.85rem] text-white/70">
          {index + 1} / {n}
        </p>
        <p className="mx-4 hidden truncate text-[0.9rem] text-white/80 md:block">{title}</p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={t.common.close} className="grid size-11 place-items-center rounded-[3px] hover:bg-white/10">
          <X className="size-6" />
        </button>
      </div>
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden px-2 sm:px-16"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={ph.src}
            src={ph.src}
            alt={`${title} — ${t.card.photo(index + 1, n)}`}
            className="max-h-full max-w-full object-contain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        </AnimatePresence>
        <button type="button" onClick={() => go(-1)} aria-label={t.card.prevPhoto} className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-[3px] bg-white/10 hover:bg-white/20 sm:left-5">
          <ChevronLeft className="size-6" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label={t.card.nextPhoto} className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-[3px] bg-white/10 hover:bg-white/20 sm:right-5">
          <ChevronRight className="size-6" />
        </button>
      </div>
      <div ref={thumbs} className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-4 sm:px-6">
        {photos.map((p, i) => (
          <button
            key={p.thumb}
            data-i={i}
            type="button"
            onClick={() => onIndex(i)}
            aria-label={t.card.photo(i + 1, n)}
            aria-current={i === index}
            className={`h-16 w-24 shrink-0 overflow-hidden transition-opacity ${i === index ? 'opacity-100 outline-2 outline-offset-2 outline-white' : 'opacity-45 hover:opacity-80'}`}
          >
            <img src={p.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </motion.div>
  );
}

/** Galería principal de la ficha: mosaico en escritorio, carrusel en móvil */
export function PropertyGallery({ photos, title }: { photos: Photo[]; title: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const [mobileIdx, setMobileIdx] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const n = photos.length;
  if (!n) return null;
  const side = photos.slice(1, 5);

  return (
    <>
      {/* Móvil: carrusel con desplazamiento nativo */}
      <div className="relative md:hidden">
        <div
          ref={scroller}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget;
            setMobileIdx(Math.round(el.scrollLeft / el.clientWidth));
          }}
        >
          {photos.map((p, i) => (
            <button key={p.src} type="button" onClick={() => setOpen(i)} className="aspect-[4/3] w-full shrink-0 snap-center" aria-label={t.card.photo(i + 1, n)}>
              <img src={i < 2 ? p.src : p.thumb} alt={i === 0 ? title : ''} loading={i === 0 ? 'eager' : 'lazy'} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <span className="num absolute bottom-3 right-3 rounded-[2px] bg-ink/80 px-2.5 py-1 text-[0.78rem] font-medium text-white">
          {mobileIdx + 1} / {n}
        </span>
      </div>

      {/* Escritorio: mosaico */}
      <div className={`hidden gap-2 md:grid ${side.length >= 4 ? 'h-[min(68svh,640px)] grid-cols-4 grid-rows-2' : side.length > 0 ? 'h-[min(60svh,560px)] grid-cols-3' : 'h-[min(60svh,560px)]'}`}>
        <button type="button" onClick={() => setOpen(0)} className={`group relative overflow-hidden bg-sand ${side.length >= 4 ? 'col-span-2 row-span-2' : side.length > 0 ? 'col-span-2' : ''}`}>
          <img src={photos[0].src} alt={title} fetchPriority="high" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.02]" />
        </button>
        {side.length > 0 && side.length < 4 ? (
          <div className="grid gap-2" style={{ gridTemplateRows: `repeat(${side.length}, minmax(0, 1fr))` }}>
            {side.map((p, i) => (
              <button key={p.src} type="button" onClick={() => setOpen(i + 1)} className="group relative overflow-hidden bg-sand">
                <img src={p.thumb} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />
              </button>
            ))}
          </div>
        ) : (
          side.map((p, i) => (
            <button key={p.src} type="button" onClick={() => setOpen(i + 1)} className="group relative overflow-hidden bg-sand" aria-label={t.card.photo(i + 2, n)}>
              <img src={p.thumb} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />
            </button>
          ))
        )}
      </div>
      {n > 1 && (
        <div className="mt-3 hidden justify-end md:flex">
          <button type="button" onClick={() => setOpen(0)} className="inline-flex h-10 items-center gap-2 rounded-[3px] border border-line bg-white px-4 text-[0.85rem] font-semibold hover:border-ink">
            <Grid2x2 className="size-4" />
            {t.property.photos(n)}
          </button>
        </div>
      )}

      <AnimatePresence>{open !== null && <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} title={title} />}</AnimatePresence>
    </>
  );
}
