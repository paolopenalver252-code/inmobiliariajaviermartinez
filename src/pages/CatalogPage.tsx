import { ArrowRight, LayoutGrid, List, Map as MapIcon, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PropertyCard } from '../components/property/PropertyCard';
import { ActiveChips, SelectField } from '../components/search/FilterFields';
import { FilterDrawer } from '../components/search/FilterDrawer';
import { ButtonLink } from '../components/ui/Button';
import { useI18n } from '../i18n/I18nProvider';
import { formatEuro } from '../lib/format';
import { activeFilterCount, filtersFromParams, filtersToParams, PRICE_STEPS, searchProperties, SORT_KEYS, updateFilter, type SearchFilters, type SortKey } from '../lib/search';
import { useSeo } from '../lib/seo';
import { activeProperties, catalogOptions } from '../services/catalog/repository';
import type { Operation } from '../services/catalog/types';

const CatalogMap = lazy(() => import('../components/map/CatalogMap'));

type View = 'cuadricula' | 'listado' | 'mapa';
const PAGE = 9;

export default function CatalogPage({ operation }: { operation?: Operation }) {
  const { t, lang } = useI18n();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params, operation), [params, operation]);
  const sort = (SORT_KEYS.includes(params.get('orden') as SortKey) ? params.get('orden') : 'relevancia') as SortKey;
  const view = (['cuadricula', 'listado', 'mapa'].includes(params.get('vista') ?? '') ? params.get('vista') : 'cuadricula') as View;
  const [drawer, setDrawer] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [hovered, setHovered] = useState<string | null>(null);
  const [mobileMap, setMobileMap] = useState(false);

  const results = useMemo(() => searchProperties(activeProperties(), filters, sort), [filters, sort]);
  const nActive = activeFilterCount(filters);
  const opts = catalogOptions(filters.operation ?? undefined);

  useEffect(() => setLimit(PAGE), [filters, sort]);

  const commit = useCallback(
    (next: { filters?: SearchFilters; sort?: SortKey; view?: View }) => {
      const p = filtersToParams(next.filters ?? filters, { omitOperation: !!operation });
      const s = next.sort ?? sort;
      const v = next.view ?? view;
      if (s !== 'relevancia') p.set('orden', s);
      if (v !== 'cuadricula') p.set('vista', v);
      setParams(p, { replace: true, preventScrollReset: true });
    },
    [filters, sort, view, operation, setParams],
  );
  const setFilters = (f: SearchFilters) => commit({ filters: f });

  const title = operation === 'venta' ? t.catalog.titleBuy : operation === 'alquiler' ? t.catalog.titleRent : t.catalog.titleAll;
  const subtitle = operation === 'alquiler' ? t.catalog.subtitleRent : t.catalog.subtitleBuy;
  useSeo({ title: operation === 'venta' ? t.seo.buy : operation === 'alquiler' ? t.seo.rent : t.seo.catalog, description: subtitle });

  const tabs: { to: string; label: string; active: boolean; count: number }[] = [
    { to: '/inmuebles', label: t.catalog.tabs.todos, active: !operation && !filters.operation, count: activeProperties().length },
    { to: '/comprar', label: t.catalog.tabs.venta, active: operation === 'venta' || filters.operation === 'venta', count: activeProperties('venta').length },
    { to: '/alquilar', label: t.catalog.tabs.alquiler, active: operation === 'alquiler' || filters.operation === 'alquiler', count: activeProperties('alquiler').length },
  ];

  const viewBtns: { v: View; label: string; icon: typeof List }[] = [
    { v: 'cuadricula', label: t.catalog.grid, icon: LayoutGrid },
    { v: 'listado', label: t.catalog.list, icon: List },
    { v: 'mapa', label: t.catalog.map, icon: MapIcon },
  ];

  const visible = view === 'mapa' ? results : results.slice(0, limit);

  // Enlace al Personal Shopper conservando los filtros actuales
  const shopperQs = filtersToParams(filters).toString();
  const shopperLink = `/personal-shopper${shopperQs ? `?${shopperQs}` : ''}#busqueda`;

  const empty = (
    <div className="border border-line bg-bone px-6 py-16 text-center sm:px-12">
      <p className="eyebrow text-muted">{t.catalog.emptyTitle}</p>
      <h2 className="font-display mt-3 text-[1.9rem] font-semibold">{t.shopper.promptTitle}</h2>
      <p className="mx-auto mt-3 max-w-lg text-[1.02rem] leading-relaxed text-ink-2/80">{t.shopper.promptText}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => setFilters({ ...filtersFromParams(new URLSearchParams(), operation) })} className="h-12 rounded-[3px] border border-ink/20 px-6 text-[0.92rem] font-semibold hover:border-ink">
          {t.search.clear}
        </button>
        <ButtonLink to={shopperLink} arrow>
          {t.shopper.cta}
        </ButtonLink>
      </div>
    </div>
  );

  return (
    <>
      <header className="border-b border-line bg-bone">
        <div className="container-x pb-8 pt-12 sm:pt-16">
          <p className="eyebrow text-muted">{t.catalog.eyebrow}</p>
          <h1 className="font-display mt-3 max-w-4xl text-[2.4rem] leading-[1] font-semibold sm:text-[3.6rem]">{title}</h1>
          <nav aria-label={t.catalog.view} className="mt-8 flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={tab.active ? 'page' : undefined}
                className={`flex h-11 shrink-0 items-center gap-2 rounded-[3px] px-5 text-[0.92rem] font-semibold transition-colors ${tab.active ? 'bg-ink text-white' : 'bg-white text-ink-2 hover:text-ink'}`}
              >
                {tab.label}
                <span className={`num text-[0.75rem] ${tab.active ? 'text-white/60' : 'text-muted'}`}>{tab.count}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Barra de filtros */}
      <div className="sticky top-[4.5rem] z-30 border-b border-line bg-white/95 backdrop-blur-md">
        <div className="container-x flex items-end gap-3 py-3">
          <div className="hidden flex-1 grid-cols-4 gap-3 lg:grid">
            <SelectField label={t.search.municipality} value={filters.municipality} onChange={(v) => setFilters(updateFilter(filters, 'municipality', v))}>
              <option value="">{t.common.all}</option>
              {opts.municipalities().map((m) => (
                <option key={m}>{m}</option>
              ))}
            </SelectField>
            <SelectField label={t.search.type} value={filters.type} onChange={(v) => setFilters(updateFilter(filters, 'type', v))}>
              <option value="">{t.common.all}</option>
              {opts.types.map((ty) => (
                <option key={ty} value={ty}>
                  {t.type[ty] ?? ty}
                </option>
              ))}
            </SelectField>
            <SelectField label={t.search.priceMax} value={filters.priceMax?.toString() ?? ''} onChange={(v) => setFilters(updateFilter(filters, 'priceMax', v ? Number(v) : null))}>
              <option value="">{t.search.anyPrice}</option>
              {PRICE_STEPS[filters.operation ?? 'venta'].map((s) => (
                <option key={s} value={s}>
                  {formatEuro(s, lang)}
                </option>
              ))}
            </SelectField>
            <SelectField label={t.search.bedrooms} value={filters.bedrooms?.toString() ?? ''} onChange={(v) => setFilters(updateFilter(filters, 'bedrooms', v ? Number(v) : null))}>
              <option value="">{t.common.any}</option>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {t.search.plus(n)}
                </option>
              ))}
            </SelectField>
          </div>
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[3px] border border-ink bg-ink px-5 text-[0.9rem] font-semibold text-white transition-colors hover:bg-ink-2 max-lg:flex-1 max-lg:justify-center"
          >
            <SlidersHorizontal className="size-4" />
            <span className="lg:hidden">{t.search.filters}</span>
            <span className="max-lg:hidden">{t.search.advanced}</span>
            {nActive > 0 && <span className="num grid size-5 place-items-center rounded-[2px] bg-brand text-[0.7rem]">{nActive}</span>}
          </button>
          <div className="flex shrink-0 rounded-[3px] border border-line p-1" role="group" aria-label={t.catalog.view}>
            {viewBtns.map(({ v, label, icon: Icon }) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                title={label}
                onClick={() => commit({ view: v })}
                className={`flex h-10 items-center gap-2 rounded-[2px] px-3 text-[0.85rem] font-semibold transition-colors ${view === v ? 'bg-bone text-ink' : 'text-muted hover:text-ink'}`}
              >
                <Icon className="size-4" />
                <span className="max-xl:sr-only">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="container-x py-8 sm:py-10" aria-live="polite">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="num text-[0.95rem] font-semibold">{t.catalog.count(results.length)}</p>
            <ActiveChips filters={filters} onChange={setFilters} />
          </div>
          <label className="flex items-center gap-3 text-[0.85rem] text-muted">
            <span className="shrink-0">{t.catalog.sort}</span>
            <select className="field h-10! w-auto min-w-56" value={sort} onChange={(e) => commit({ sort: e.target.value as SortKey })}>
              {SORT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {t.catalog.sortOptions[k]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {results.length === 0 ? (
          empty
        ) : view === 'mapa' ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className={`${mobileMap ? 'max-lg:hidden' : ''} space-y-8 lg:max-h-[calc(100svh-12rem)] lg:overflow-y-auto lg:pr-3`}>
              {visible.map((p) => (
                <PropertyCard key={p.id} p={p} variant="compact" highlighted={hovered === p.id} onHoverChange={setHovered} />
              ))}
            </div>
            <div className={`${mobileMap ? '' : 'max-lg:hidden'} lg:sticky lg:top-[10.5rem] lg:h-[calc(100svh-12rem)]`}>
              <Suspense fallback={<div className="h-[70svh] animate-pulse bg-sand lg:h-full" />}>
                <CatalogMap properties={results} highlighted={hovered} onHighlight={setHovered} className="h-[70svh] lg:h-full" />
              </Suspense>
            </div>
            <button
              type="button"
              onClick={() => setMobileMap((m) => !m)}
              className="fixed bottom-24 left-1/2 z-30 inline-flex h-11 -translate-x-1/2 items-center gap-2 rounded-[3px] bg-ink px-5 text-[0.9rem] font-semibold text-white shadow-[0_2px_10px_-2px_rgb(0_0_0/0.35)] lg:hidden"
            >
              {mobileMap ? <List className="size-4" /> : <MapIcon className="size-4" />}
              {mobileMap ? t.catalog.list : t.catalog.map}
            </button>
          </div>
        ) : (
          <>
            <motion.ul layout className={view === 'listado' ? 'space-y-10' : 'grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3'}>
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((p, i) => (
                  <motion.li
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: Math.min(i, 6) * 0.03 }}
                  >
                    <PropertyCard p={p} variant={view === 'listado' ? 'list' : 'grid'} priority={i < 3} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
            {results.length > limit && (
              <div className="mt-14 flex justify-center">
                <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="h-12 rounded-[3px] border border-ink/20 px-8 text-[0.92rem] font-semibold transition-colors hover:border-ink">
                  {t.common.loadMore} ({results.length - limit})
                </button>
              </div>
            )}
          </>
        )}

        {results.length > 0 && (
          <div className="mt-20 grid items-center gap-6 bg-ink p-8 text-white sm:p-10 md:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow text-white/60">{t.shopper.nav}</p>
              <p className="font-display mt-2 text-[1.7rem] leading-tight font-semibold">{t.shopper.promptTitle}</p>
              <p className="mt-2 text-white/75">{t.shopper.promptText}</p>
            </div>
            <ButtonLink to={shopperLink} arrow>
              {t.shopper.cta}
            </ButtonLink>
          </div>
        )}

        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-line pt-8 sm:flex-row sm:items-center">
          <p className="max-w-xl text-[0.95rem] text-ink-2/80">{t.sold.text}</p>
          <Link to="/vendidos" className="inline-flex items-center gap-2 text-[0.92rem] font-semibold hover:text-brand">
            {t.sold.cta}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <FilterDrawer open={drawer} onClose={() => setDrawer(false)} filters={filters} onChange={setFilters} lockOperation={!!operation} count={results.length} />
    </>
  );
}
