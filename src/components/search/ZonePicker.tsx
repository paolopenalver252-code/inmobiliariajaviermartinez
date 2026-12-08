import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../../i18n/I18nProvider';
import { formatPrice } from '../../lib/format';
import { typeLabel } from '../../lib/property';
import { searchProperties, type SearchFilters } from '../../lib/search';
import { filtersZoneKey, inZone, withoutLocation, zoneGroups, zoneLabel, type ZoneKey } from '../../lib/zones';
import { activeProperties } from '../../services/catalog/repository';
import type { Property } from '../../services/catalog/types';
import { Drawer } from '../ui/Drawer';

import { loadZoneMap } from '../map/loadZoneMap';
const ZonePickerMap = lazy(loadZoneMap);

/**
 * Elegir zona en un mapa: muestra los inmuebles que cumplen el resto de filtros y permite
 * escoger un municipio entero o una de sus zonas. La elección solo se aplica al pulsar «Aplicar».
 */
export function ZonePicker({
  open,
  onClose,
  filters,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  filters: SearchFilters;
  onApply: (key: ZoneKey) => void;
}) {
  const { t, lang } = useI18n();
  const current = filtersZoneKey(filters);
  const [draft, setDraft] = useState<ZoneKey>(current);
  const [hovered, setHovered] = useState<ZoneKey | null>(null);
  const [focus, setFocus] = useState({ key: current, n: 0 });
  const listRef = useRef<HTMLDivElement>(null);

  // Cada apertura parte de la zona ya aplicada en el buscador
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(current);
      setHovered(null);
      setFocus({ key: current, n: 0 });
    }
  }

  const list = useMemo(() => searchProperties(activeProperties(), withoutLocation(filters)), [filters]);
  const groups = useMemo(() => zoneGroups(list), [list]);
  const count = list.filter((p) => inZone(p, draft)).length;

  const fromList = (key: ZoneKey) => {
    setDraft(key);
    setFocus((f) => ({ key, n: f.n + 1 }));
  };
  const fromMap = (key: ZoneKey) => {
    setDraft(key);
    // Con la lista al lado del mapa, se lleva la zona a la vista. En móvil la lista va debajo del mapa
    // y desplazarla lo sacaría de pantalla: allí basta el resumen del pie
    if (!window.matchMedia('(min-width: 768px)').matches) return;
    requestAnimationFrame(() => listRef.current?.querySelector(`[data-key="${CSS.escape(key)}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };
  const hover = (key: ZoneKey | null) => ({
    onPointerEnter: () => setHovered(key),
    onPointerLeave: () => setHovered(null),
    onFocus: () => setHovered(key),
    onBlur: () => setHovered(null),
  });
  const detail = (p: Property) =>
    [typeLabel(p, t), p.rooms.bedrooms !== null && `${p.rooms.bedrooms} ${t.common.rooms}`, formatPrice(p, lang), p.status === 'reservado' && t.status.reservado]
      .filter(Boolean)
      .join(' · ');

  const row = (on: boolean) =>
    `flex w-full items-baseline justify-between gap-3 text-left transition-colors duration-200 ${
      on ? 'bg-bone shadow-[inset_2px_0_0_var(--color-brand)]' : 'hover:bg-bone/70'
    }`;

  return createPortal(
    <Drawer
      open={open}
      onClose={onClose}
      eyebrow={`${t.search.location} · ${t.search.results(list.length)}`}
      title={t.search.mapTitle}
      width="sm:w-[min(72rem,100vw)]"
      bodyClass="flex flex-col overflow-y-auto overscroll-contain md:flex-row md:overflow-hidden"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 text-[0.92rem]" aria-live="polite">
            <span className="text-muted">{t.search.mapSelection}: </span>
            <strong className="font-semibold">{zoneLabel(draft) || t.search.allZones}</strong>
            <span className="num text-muted"> · {t.search.results(count)}</span>
          </p>
          <div className="flex gap-3">
            {draft && (
              <button
                type="button"
                onClick={() => fromList('')}
                className="h-12 rounded-[3px] border border-line px-4 text-[0.9rem] font-semibold text-ink transition-colors hover:border-ink"
              >
                {t.search.allZones}
              </button>
            )}
            <button
              type="button"
              onClick={() => onApply(draft)}
              className="h-12 flex-1 rounded-[3px] bg-brand px-7 text-[0.95rem] font-semibold text-white transition-colors hover:bg-brand-600 sm:flex-none"
            >
              {t.search.mapApply}
            </button>
          </div>
        </div>
      }
    >
      <div className="h-[46svh] shrink-0 md:h-auto md:flex-1">
        {open && (
          <Suspense fallback={<div className="h-full animate-pulse bg-sand" />}>
            <ZonePickerMap properties={list} selected={draft} hovered={hovered} focus={focus} onSelect={fromMap} className="h-full" />
          </Suspense>
        )}
      </div>

      <div ref={listRef} className="md:w-[22rem] md:shrink-0 md:overflow-y-auto md:overscroll-contain md:border-l md:border-line">
        <p className="border-b border-line px-5 py-4 text-[0.85rem] leading-relaxed text-muted">{t.search.mapHint}</p>
        {list.length === 0 ? (
          <p className="px-5 py-6 text-[0.92rem] text-ink-2">{t.search.mapEmpty}</p>
        ) : (
          <ul>
            <li>
              <button type="button" data-key="" aria-pressed={draft === ''} onClick={() => fromList('')} className={`${row(draft === '')} px-5 py-3.5`}>
                <span className="font-semibold">{t.search.allZones}</span>
                <span className="num text-[0.85rem] text-muted">{list.length}</span>
              </button>
            </li>
            {groups.map((g) => (
              <li key={g.key} className="border-t border-line">
                <button
                  type="button"
                  data-key={g.key}
                  aria-pressed={draft === g.key}
                  onClick={() => fromList(g.key)}
                  {...hover(g.key)}
                  className={`${row(draft === g.key)} px-5 pb-2 pt-3.5`}
                >
                  <span className="font-display text-[1.15rem] font-semibold">{g.municipality}</span>
                  <span className="num text-[0.85rem] text-muted">{g.count}</span>
                </button>
                <ul className="pb-2">
                  {g.zones.map((z) => (
                    <li key={z.key}>
                      <button
                        type="button"
                        data-key={z.key}
                        aria-pressed={draft === z.key}
                        onClick={() => fromList(z.key)}
                        {...hover(z.key)}
                        className={`${row(draft === z.key)} py-2 pl-8 pr-5`}
                      >
                        <span className="min-w-0">
                          <span className="block text-[0.92rem] font-semibold">{z.zone || g.municipality}</span>
                          {z.properties.map((p) => (
                            <span key={p.id} className="mt-0.5 block text-[0.8rem] leading-snug text-muted">
                              {detail(p)}
                            </span>
                          ))}
                        </span>
                        <span className="num text-[0.85rem] text-muted">{z.properties.length}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>,
    document.body,
  );
}
