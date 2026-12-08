import { ChevronDown, MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nProvider';
import { useMediaQuery } from '../../lib/hooks';
import { activeFilterCount, EMPTY_FILTERS, filtersToParams, searchProperties, updateFilter, type SearchFilters } from '../../lib/search';
import { applyZone, filtersZoneKey, zoneLabel } from '../../lib/zones';
import { activeProperties } from '../../services/catalog/repository';
import type { Operation } from '../../services/catalog/types';
import { ActiveChips, AdvancedFields, PriceFields, RoomsFields, TypeField } from './FilterFields';
import { loadZoneMap } from '../map/loadZoneMap';
import { ZonePicker } from './ZonePicker';

/**
 * Buscador de la portada, integrado en el hero. La ubicación se elige en un mapa con los inmuebles
 * del catálogo; habitaciones, baños y el resto de criterios quedan en «Filtros avanzados».
 * En móvil la fila principal solo lleva ubicación y tipo: el precio pasa también a «Filtros avanzados».
 * Al buscar dirige al catálogo filtrado con los parámetros en la URL.
 */
export function HomeSearch({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const mobile = useMediaQuery('(max-width: 639px)');
  const [filters, setFilters] = useState<SearchFilters>({ ...EMPTY_FILTERS, operation: 'venta' });
  const [expanded, setExpanded] = useState(false);
  const [picking, setPicking] = useState(false);
  const count = useMemo(() => searchProperties(activeProperties(), filters).length, [filters]);
  const nActive = activeFilterCount(filters);
  // Filtros activos que están dentro del panel avanzado (en móvil, también el precio)
  const nAdvanced = activeFilterCount({
    ...filters,
    province: '',
    municipality: '',
    zone: '',
    type: '',
    ...(mobile ? {} : { priceMin: null, priceMax: null }),
  });
  const place = zoneLabel(filtersZoneKey(filters));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const params = filtersToParams(filters, { omitOperation: true }).toString();
    navigate(`${filters.operation === 'alquiler' ? '/alquilar' : '/comprar'}${params ? `?${params}` : ''}`);
  };
  const ops: { v: Operation; label: string }[] = [
    { v: 'venta', label: t.operation.ventaVerb },
    { v: 'alquiler', label: t.operation.alquilerVerb },
  ];
  // Al cambiar de operación, una zona sin inmuebles de ese tipo dejaría la búsqueda vacía: se conserva
  // solo si sigue teniendo alguno
  const setOperation = (op: Operation) => {
    const next = updateFilter(filters, 'operation', op);
    const keep = !next.municipality || searchProperties(activeProperties(), { ...EMPTY_FILTERS, operation: op, municipality: next.municipality, zone: next.zone }).length > 0;
    setFilters(keep ? next : { ...next, province: '', municipality: '', zone: '' });
  };

  return (
    <form onSubmit={submit} role="search" aria-label={t.search.title} className={`bg-white text-ink ${className}`}>
      {/* Operación */}
      <div className="flex items-stretch justify-between border-b border-line">
        <div role="radiogroup" aria-label={t.search.operation} className="flex">
          {ops.map((o) => {
            const on = filters.operation === o.v;
            return (
              <button
                key={o.v}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setOperation(o.v)}
                className={`relative h-12 px-5 text-[0.95rem] font-semibold transition-colors sm:px-7 ${
                  on ? 'text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-brand' : 'text-muted hover:text-ink'
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
        <p className="num flex items-center pr-4 text-[0.85rem] text-muted sm:pr-5" aria-live="polite">
          {t.search.results(count)}
        </p>
      </div>

      {/* Ubicación en el mapa, tipo y precio en celdas separadas por líneas finas */}
      <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))_auto]">
        <button
          type="button"
          onClick={() => setPicking(true)}
          onPointerEnter={() => void loadZoneMap()}
          onFocus={() => void loadZoneMap()}
          aria-haspopup="dialog"
          aria-label={`${t.search.location}: ${place || t.search.allZones}. ${t.search.pickOnMap}`}
          className="field-cell text-left outline-none"
        >
          <span className="block truncate text-[0.76rem] font-medium text-muted">{t.search.location}</span>
          <span className="mt-0.5 flex h-7 min-w-0 items-center gap-1.5 text-[0.95rem] font-semibold">
            <MapPin className={`size-4 shrink-0 ${place ? 'text-brand' : 'text-ink'}`} />
            {place ? (
              <span className="truncate">{place}</span>
            ) : (
              <>
                {/* En móvil y tableta la celda es estrecha: texto corto para que no se corte */}
                <span className="truncate lg:hidden">{t.search.pickOnMapShort}</span>
                <span className="truncate max-lg:hidden">{t.search.pickOnMap}</span>
              </>
            )}
          </span>
        </button>
        <TypeField variant="cell" filters={filters} onChange={setFilters} />
        {!mobile && <PriceFields variant="cell" filters={filters} onChange={setFilters} />}
        <button
          type="submit"
          className="group/btn col-span-2 inline-flex min-h-14 items-center justify-center gap-2.5 bg-brand px-7 text-[0.98rem] font-semibold text-white transition-colors duration-300 hover:bg-brand-600 sm:col-span-4 xl:col-span-1"
        >
          <Search className="size-[1.1rem] transition-transform duration-300 group-hover/btn:scale-110" />
          {t.search.showResults(count)}
        </button>
      </div>

      {/* Más filtros, filtros activos y limpiar */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-controls={expanded ? 'filtros-avanzados' : undefined}
          className="inline-flex items-center gap-2 text-[0.88rem] font-semibold text-ink hover:text-brand"
        >
          <SlidersHorizontal className="size-4" />
          {expanded ? t.search.hideAdvanced : t.search.advanced}
          {nAdvanced > 0 && (
            <span className="num grid h-5 min-w-5 place-items-center rounded-[3px] bg-brand px-1 text-[0.72rem] font-semibold text-white">
              <span className="sr-only">{t.search.active}: </span>
              {nAdvanced}
            </span>
          )}
          <ChevronDown className={`size-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
        </button>
        <ActiveChips filters={filters} onChange={setFilters} className="max-sm:hidden" />
        {nActive > 0 && (
          <button
            type="button"
            onClick={() => setFilters({ ...EMPTY_FILTERS, operation: filters.operation })}
            className="ml-auto inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-muted hover:text-ink"
          >
            <RotateCcw className="size-3.5" />
            {t.search.clear}
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id="filtros-avanzados"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-line px-4 py-5 sm:px-5">
              <AdvancedFields
                filters={filters}
                onChange={setFilters}
                columns="lg:grid-cols-3 xl:grid-cols-6"
                before={
                  <>
                    {mobile && <PriceFields filters={filters} onChange={setFilters} />}
                    <RoomsFields filters={filters} onChange={setFilters} />
                  </>
                }
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ZonePicker
        open={picking}
        onClose={() => setPicking(false)}
        filters={filters}
        onApply={(key) => {
          setFilters(applyZone(filters, key));
          setPicking(false);
        }}
      />
    </form>
  );
}
