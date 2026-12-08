import { Bath, BedDouble, ChevronLeft, ChevronRight, Heart, Maximize2 } from 'lucide-react';
import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nProvider';
import { toggleFavorite, useFavorites } from '../../lib/favorites';
import { formatNumber, formatPrice } from '../../lib/format';
import { highlights, placeLabel, propertyPath, propertyTitle, statusBadge, streetLabel, typeLabel } from '../../lib/property';
import type { Property } from '../../services/catalog/types';

const MAX_PHOTOS = 8;

export function StatusBadge({ p, className = '' }: { p: Property; className?: string }) {
  const { t } = useI18n();
  const b = statusBadge(p, t);
  if (!b) return null;
  const tone = { brand: 'bg-brand text-white', dark: 'bg-ink text-white', light: 'bg-white text-ink' }[b.tone];
  return <span className={`inline-flex h-7 items-center rounded-[2px] px-2.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] ${tone} ${className}`}>{b.label}</span>;
}

export function FavoriteButton({ id, className = '', tone = 'light' }: { id: string; className?: string; tone?: 'light' | 'dark' }) {
  const { t } = useI18n();
  const favs = useFavorites();
  const on = favs.includes(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id);
      }}
      aria-pressed={on}
      aria-label={on ? t.card.saved : t.card.save}
      title={on ? t.card.saved : t.card.save}
      className={`grid size-10 place-items-center rounded-[3px] transition-[background-color,transform] duration-300 active:scale-90 ${
        tone === 'light' ? 'bg-white/90 text-ink hover:bg-white' : 'border border-line bg-white text-ink hover:border-ink'
      } ${className}`}
    >
      <Heart className={`size-[1.1rem] transition-colors ${on ? 'fill-brand text-brand' : ''}`} strokeWidth={1.8} />
    </button>
  );
}

/** Carrusel ligero de fotografías para tarjetas (flechas, puntos y deslizamiento táctil) */
function CardGallery({ p, title, priority, to }: { p: Property; title: string; priority?: boolean; to: string }) {
  const { t } = useI18n();
  const photos = p.media.photos.slice(0, MAX_PHOTOS);
  const [i, setI] = useState(0);
  const [warm, setWarm] = useState(false);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const n = photos.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') start.current = e.clientX;
  };
  const onUp = (e: PointerEvent) => {
    if (start.current === null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 40) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };

  if (!n) return <div className="aspect-[4/3] bg-sand" />;

  return (
    <div className="relative z-[1] aspect-[4/3] touch-pan-y overflow-hidden bg-sand" onMouseEnter={() => setWarm(true)} onPointerDown={onDown} onPointerUp={onUp}>
      <Link
        to={to}
        tabIndex={-1}
        aria-hidden
        className="absolute inset-0"
        draggable={false}
        onClick={(e) => {
          if (swiped.current) {
            e.preventDefault();
            swiped.current = false;
          }
        }}
      >
      {photos.map((ph, idx) =>
        idx === i || (warm && Math.abs(idx - i) === 1) ? (
          <img
            key={ph.thumb}
            src={ph.thumb}
            alt={idx === 0 ? title : `${title} — ${t.card.photo(idx + 1, p.media.photos.length)}`}
            loading={priority && idx === 0 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-quart)] group-hover:scale-[1.03] ${idx === i ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : null,
      )}
      </Link>
      {n > 1 && (
        <>
          <button
            type="button"
            aria-label={t.card.prevPhoto}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              go(-1);
            }}
            className="absolute left-3 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-[3px] bg-white/90 text-ink opacity-0 transition-opacity duration-300 hover:bg-white group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label={t.card.nextPhoto}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              go(1);
            }}
            className="absolute right-3 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-[3px] bg-white/90 text-ink opacity-0 transition-opacity duration-300 hover:bg-white group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
          >
            <ChevronRight className="size-4" />
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5" aria-hidden>
            {photos.map((_, idx) => (
              <span key={idx} className={`h-[2px] bg-white transition-all duration-300 ${idx === i ? 'w-5 opacity-100' : 'w-[3px] opacity-60'}`} />
            ))}
          </div>
          <span className="sr-only" aria-live="polite">
            {t.card.photo(i + 1, n)}
          </span>
        </>
      )}
    </div>
  );
}

function Specs({ p, className = '' }: { p: Property; className?: string }) {
  const { t, lang } = useI18n();
  const items = [
    p.rooms.bedrooms !== null && { icon: BedDouble, label: `${p.rooms.bedrooms}`, sr: t.common.bedrooms },
    p.rooms.bathrooms !== null && { icon: Bath, label: `${p.rooms.bathrooms}`, sr: t.common.bathrooms },
    p.surface.built !== null && { icon: Maximize2, label: `${formatNumber(p.surface.built, lang)} m²`, sr: t.common.area },
  ].filter(Boolean) as { icon: typeof Bath; label: string; sr: string }[];
  return (
    <ul className={`flex items-center gap-5 text-[0.88rem] text-ink-2 ${className}`}>
      {items.map(({ icon: Icon, label, sr }) => (
        <li key={sr} className="flex items-center gap-1.5">
          <Icon className="size-4 text-muted" strokeWidth={1.6} aria-hidden />
          <span className="num font-medium">{label}</span>
          <span className="sr-only">{sr}</span>
        </li>
      ))}
    </ul>
  );
}

export function PropertyCard({
  p,
  variant = 'grid',
  priority,
  highlighted,
  onHoverChange,
}: {
  p: Property;
  variant?: 'grid' | 'list' | 'compact';
  priority?: boolean;
  highlighted?: boolean;
  onHoverChange?: (id: string | null) => void;
}) {
  const { t, lang } = useI18n();
  const title = propertyTitle(p, t);
  const hl = highlights(p, t);
  const closed = p.status === 'vendido' || p.status === 'alquilado';
  const isList = variant === 'list' || variant === 'compact';

  return (
    <article
      className={`group relative flex bg-white transition-[box-shadow,outline-color] duration-300 ${isList ? 'flex-col sm:flex-row' : 'flex-col'} ${
        highlighted ? 'outline-2 outline-brand outline-offset-4' : 'outline-transparent'
      }`}
      onMouseEnter={() => onHoverChange?.(p.id)}
      onMouseLeave={() => onHoverChange?.(null)}
      onFocus={() => onHoverChange?.(p.id)}
      onBlur={() => onHoverChange?.(null)}
    >
      <div className={`relative ${isList ? (variant === 'compact' ? 'sm:w-[44%]' : 'sm:w-[46%] lg:w-[42%]') : ''} shrink-0`}>
        <CardGallery p={p} title={title} priority={priority} to={propertyPath(p)} />
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between">
          <StatusBadge p={p} />
          <span />
        </div>
        <FavoriteButton id={p.id} className="absolute right-3 top-3 z-20" />
      </div>

      <div className={`flex flex-1 flex-col ${isList ? 'pt-5 sm:pl-7 sm:pt-1' : 'pt-5'}`}>
        <div className="flex items-baseline justify-between gap-3">
          <p className={`font-display num font-semibold leading-none text-ink ${variant === 'compact' ? 'text-[1.45rem]' : 'text-[1.7rem]'} ${closed ? 'text-ink/60' : ''}`}>
            {formatPrice(p, lang)}
          </p>
          <p className="num shrink-0 text-[0.75rem] font-medium uppercase tracking-[0.1em] text-muted">
            {t.common.ref} {p.ref}
          </p>
        </div>
        <h3 className="mt-2.5 text-[1rem] font-semibold leading-snug text-ink">
          <Link to={propertyPath(p)} className="after:absolute after:inset-0 after:z-0 focus-visible:outline-none" aria-label={`${title} — ${formatPrice(p, lang)}`}>
            {typeLabel(p, t)} · {placeLabel(p)}
          </Link>
        </h3>
        {streetLabel(p) && <p className="mt-0.5 text-[0.88rem] text-muted">{streetLabel(p)}</p>}
        <Specs p={p} className="mt-4" />
        {hl.length > 0 && variant !== 'compact' && (
          <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[0.8rem] text-muted">
            {hl.map((h, i) => (
              <li key={h} className="flex items-center gap-3">
                {i > 0 && <span className="size-1 rounded-full bg-line" aria-hidden />}
                {h}
              </li>
            ))}
          </ul>
        )}
        {variant === 'list' && p.description.es && (
          <p className="mt-4 line-clamp-3 text-[0.92rem] leading-relaxed text-ink-2/80">{p.description.es.join(' ')}</p>
        )}
        <div className={`mt-auto flex items-center justify-between border-t border-line pt-4 ${isList ? 'mt-5' : 'mt-5'}`}>
          <span className="text-[0.85rem] font-semibold text-ink transition-colors group-hover:text-brand">{t.card.details}</span>
          <ChevronRight className="size-4 text-ink transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-brand" />
        </div>
      </div>
    </article>
  );
}
