import { Check, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { formatEuro } from '../../lib/format';
import { AMENITY_KEYS, AREA_STEPS, PRICE_STEPS, updateFilter, type SearchFilters } from '../../lib/search';
import { catalogOptions } from '../../services/catalog/repository';
import type { Operation } from '../../services/catalog/types';

export type FieldKey = 'province' | 'municipality' | 'zone' | 'type' | 'priceMin' | 'priceMax' | 'bedrooms' | 'bathrooms';

export interface FilterProps {
  filters: SearchFilters;
  onChange: (f: SearchFilters) => void;
  /** Bloquea la operación (páginas /comprar y /alquilar) */
  lockOperation?: boolean;
  /** «cell»: celdas compactas del buscador de portada */
  variant?: 'field' | 'cell';
  /** Clases por campo (p. ej. ocultar algunos en móvil) */
  cellClass?: (k: FieldKey) => string;
}

export function SelectField({
  label,
  value,
  onChange,
  children,
  className = '',
  disabled,
  variant = 'field',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  variant?: 'field' | 'cell';
}) {
  const id = useId();
  const cell = variant === 'cell';
  return (
    <div className={`${cell ? 'field-cell' : ''} ${className}`.trim()}>
      <label htmlFor={id} className={cell ? '' : 'field-label'}>
        {label}
      </label>
      <select id={id} className={cell ? '' : 'field'} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        {children}
      </select>
    </div>
  );
}

export function OperationToggle({ value, onChange, className = '', allowAll = false }: { value: Operation | null; onChange: (v: Operation | null) => void; className?: string; allowAll?: boolean }) {
  const { t } = useI18n();
  const labelId = useId();
  const opts: { v: Operation | null; label: string }[] = [
    ...(allowAll ? [{ v: null, label: t.catalog.tabs.todos }] : []),
    { v: 'venta', label: t.operation.ventaVerb },
    { v: 'alquiler', label: t.operation.alquilerVerb },
  ];
  return (
    <div className={className}>
      <span className="field-label" id={labelId}>
        {t.search.operation}
      </span>
      <div role="radiogroup" aria-labelledby={labelId} className="grid h-12 auto-cols-fr grid-flow-col rounded-[3px] border border-line bg-bone p-1">
        {opts.map((o) => {
          const active = value === o.v || (!allowAll && value === null && o.v === 'venta');
          return (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.v)}
              className={`rounded-[2px] text-[0.88rem] font-semibold transition-colors duration-200 ${active ? 'bg-ink text-white' : 'text-ink-2 hover:text-ink'}`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Campos principales: ubicación, tipo, precio, habitaciones y baños */
export function useFilterOptions(op: Operation | null) {
  return catalogOptions(op ?? undefined);
}

export function LocationTypeFields({ filters, onChange, variant, cellClass = () => '' }: FilterProps) {
  const { t } = useI18n();
  const opts = useFilterOptions(filters.operation);
  const set = <K extends keyof SearchFilters>(k: K, v: SearchFilters[K]) => onChange(updateFilter(filters, k, v));
  const municipalities = opts.municipalities(filters.province || undefined);
  const zoneValue = filters.zone ? (filters.municipality ? filters.zone : `${filters.municipality}::${filters.zone}`) : '';
  return (
    <>
      <SelectField variant={variant} className={cellClass('province')} label={t.search.province} value={filters.province} onChange={(v) => set('province', v)}>
        <option value="">{t.common.all}</option>
        {opts.provinces.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </SelectField>
      <SelectField variant={variant} className={cellClass('municipality')} label={t.search.municipality} value={filters.municipality} onChange={(v) => set('municipality', v)}>
        <option value="">{t.common.all}</option>
        {municipalities.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </SelectField>
      <SelectField
        variant={variant}
        className={cellClass('zone')}
        label={t.search.zone}
        value={zoneValue}
        onChange={(v) => {
          if (v.includes('::')) {
            const [m, z] = v.split('::');
            onChange({ ...filters, municipality: m, zone: z });
          } else set('zone', v);
        }}
      >
        <option value="">{t.common.all}</option>
        {filters.municipality
          ? opts.zones(filters.municipality).map((z) => <option key={z}>{z}</option>)
          : municipalities.map((m) => (
              <optgroup key={m} label={m}>
                {opts.zones(m).map((z) => (
                  <option key={`${m}::${z}`} value={`${m}::${z}`}>
                    {z}
                  </option>
                ))}
              </optgroup>
            ))}
      </SelectField>
      <TypeField variant={variant} cellClass={cellClass} filters={filters} onChange={onChange} />
    </>
  );
}

export function TypeField({ filters, onChange, variant, cellClass = () => '' }: FilterProps) {
  const { t } = useI18n();
  const opts = useFilterOptions(filters.operation);
  return (
    <SelectField variant={variant} className={cellClass('type')} label={t.search.type} value={filters.type} onChange={(v) => onChange(updateFilter(filters, 'type', v))}>
      <option value="">{t.common.all}</option>
      {opts.types.map((ty) => (
        <option key={ty} value={ty}>
          {t.type[ty] ?? ty}
        </option>
      ))}
    </SelectField>
  );
}

const toNum = (v: string) => (v === '' ? null : Number(v));

export function PriceRoomsFields(props: FilterProps) {
  return (
    <>
      <PriceFields {...props} />
      <RoomsFields {...props} />
    </>
  );
}

export function PriceFields({ filters, onChange, variant, cellClass = () => '' }: FilterProps) {
  const { t, lang } = useI18n();
  const set = <K extends keyof SearchFilters>(k: K, v: SearchFilters[K]) => onChange(updateFilter(filters, k, v));
  const steps = PRICE_STEPS[filters.operation ?? 'venta'];
  return (
    <>
      <SelectField variant={variant} className={cellClass('priceMin')} label={t.search.priceMin} value={filters.priceMin?.toString() ?? ''} onChange={(v) => set('priceMin', toNum(v))}>
        <option value="">{t.common.any}</option>
        {steps
          .filter((s) => filters.priceMax === null || s <= filters.priceMax)
          .map((s) => (
            <option key={s} value={s}>
              {formatEuro(s, lang)}
            </option>
          ))}
      </SelectField>
      <SelectField variant={variant} className={cellClass('priceMax')} label={t.search.priceMax} value={filters.priceMax?.toString() ?? ''} onChange={(v) => set('priceMax', toNum(v))}>
        <option value="">{t.search.anyPrice}</option>
        {steps
          .filter((s) => filters.priceMin === null || s >= filters.priceMin)
          .map((s) => (
            <option key={s} value={s}>
              {formatEuro(s, lang)}
            </option>
          ))}
      </SelectField>
    </>
  );
}

export function RoomsFields({ filters, onChange, variant, cellClass = () => '' }: FilterProps) {
  const { t } = useI18n();
  const opts = useFilterOptions(filters.operation);
  const set = <K extends keyof SearchFilters>(k: K, v: SearchFilters[K]) => onChange(updateFilter(filters, k, v));
  const maxBed = Math.max(4, opts.maxBedrooms);
  const maxBath = Math.max(3, Math.min(4, opts.maxBathrooms));
  return (
    <>
      <SelectField variant={variant} className={cellClass('bedrooms')} label={t.search.bedrooms} value={filters.bedrooms?.toString() ?? ''} onChange={(v) => set('bedrooms', toNum(v))}>
        <option value="">{t.common.any}</option>
        {Array.from({ length: maxBed }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n}>
            {t.search.plus(n)}
          </option>
        ))}
      </SelectField>
      <SelectField variant={variant} className={cellClass('bathrooms')} label={t.search.bathrooms} value={filters.bathrooms?.toString() ?? ''} onChange={(v) => set('bathrooms', toNum(v))}>
        <option value="">{t.common.any}</option>
        {Array.from({ length: maxBath }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n}>
            {t.search.plus(n)}
          </option>
        ))}
      </SelectField>
    </>
  );
}

export function AdvancedFields({ filters, onChange, columns = 'lg:grid-cols-4', before }: FilterProps & { columns?: string; before?: ReactNode }) {
  const { t } = useI18n();
  const opts = useFilterOptions(filters.operation);
  const set = <K extends keyof SearchFilters>(k: K, v: SearchFilters[K]) => onChange(updateFilter(filters, k, v));
  const refId = useId();
  return (
    <div className="space-y-6">
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${columns}`}>
        {before}
        <SelectField label={t.search.areaMin} value={filters.areaMin?.toString() ?? ''} onChange={(v) => set('areaMin', toNum(v))}>
          <option value="">{t.common.any}</option>
          {AREA_STEPS.filter((s) => filters.areaMax === null || s <= filters.areaMax).map((s) => (
            <option key={s} value={s}>
              {s} m²
            </option>
          ))}
        </SelectField>
        <SelectField label={t.search.areaMax} value={filters.areaMax?.toString() ?? ''} onChange={(v) => set('areaMax', toNum(v))}>
          <option value="">{t.common.any}</option>
          {AREA_STEPS.filter((s) => filters.areaMin === null || s >= filters.areaMin).map((s) => (
            <option key={s} value={s}>
              {s} m²
            </option>
          ))}
        </SelectField>
        <SelectField label={t.search.condition} value={filters.condition} onChange={(v) => set('condition', v)}>
          <option value="">{t.common.all}</option>
          {opts.conditions.map((c) => (
            <option key={c} value={c}>
              {translateCondition(c, t.status.nuevo === 'New')}
            </option>
          ))}
        </SelectField>
        <div>
          <label htmlFor={refId} className="field-label">
            {t.search.ref}
          </label>
          <input id={refId} className="field" value={filters.ref} placeholder={t.search.refPlaceholder} onChange={(e) => set('ref', e.target.value)} />
        </div>
      </div>
      <fieldset>
        <legend className="field-label">{t.search.features}</legend>
        <div className="flex flex-wrap gap-2">
          {AMENITY_KEYS.map((a) => {
            const on = filters.amenities.includes(a);
            return (
              <button
                key={a}
                type="button"
                aria-pressed={on}
                onClick={() => set('amenities', on ? filters.amenities.filter((x) => x !== a) : [...filters.amenities, a])}
                className={`inline-flex h-10 items-center gap-1.5 rounded-[3px] border px-3.5 text-[0.86rem] font-medium transition-colors duration-200 ${
                  on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-2 hover:border-ink/40'
                }`}
              >
                {on && <Check className="size-3.5" />}
                {t.amenity[a]}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

const CONDITION_EN: Record<string, string> = {
  Nuevo: 'New build',
  Reformado: 'Renovated',
  'Buen estado': 'Good condition',
  'Semi reformado': 'Partly renovated',
  'Para reformar': 'Needs renovation',
  'Estado de origen': 'Original condition',
};
export const translateCondition = (c: string, en: boolean) => (en ? (CONDITION_EN[c] ?? c) : c === 'Nuevo' ? 'A estrenar' : c);

/** Etiquetas de filtros activos con opción de quitarlos uno a uno */
export function ActiveChips({ filters, onChange, className = '' }: FilterProps & { className?: string }) {
  const { t, lang } = useI18n();
  const chips: { key: string; label: string; clear: () => SearchFilters }[] = [];
  const f = filters;
  if (f.province) chips.push({ key: 'province', label: f.province, clear: () => updateFilter(f, 'province', '') });
  if (f.municipality) chips.push({ key: 'municipality', label: f.municipality, clear: () => updateFilter(f, 'municipality', '') });
  if (f.zone) chips.push({ key: 'zone', label: f.zone, clear: () => ({ ...f, zone: '' }) });
  if (f.type) chips.push({ key: 'type', label: t.type[f.type] ?? f.type, clear: () => ({ ...f, type: '' }) });
  if (f.priceMin !== null) chips.push({ key: 'pmin', label: `${t.common.from} ${formatEuro(f.priceMin, lang)}`, clear: () => ({ ...f, priceMin: null }) });
  if (f.priceMax !== null) chips.push({ key: 'pmax', label: `${t.common.to} ${formatEuro(f.priceMax, lang)}`, clear: () => ({ ...f, priceMax: null }) });
  if (f.bedrooms !== null) chips.push({ key: 'bed', label: `${f.bedrooms}+ ${t.common.rooms}`, clear: () => ({ ...f, bedrooms: null }) });
  if (f.bathrooms !== null) chips.push({ key: 'bath', label: `${f.bathrooms}+ ${t.common.bathrooms.toLowerCase()}`, clear: () => ({ ...f, bathrooms: null }) });
  if (f.areaMin !== null) chips.push({ key: 'amin', label: `≥ ${f.areaMin} m²`, clear: () => ({ ...f, areaMin: null }) });
  if (f.areaMax !== null) chips.push({ key: 'amax', label: `≤ ${f.areaMax} m²`, clear: () => ({ ...f, areaMax: null }) });
  if (f.condition) chips.push({ key: 'cond', label: translateCondition(f.condition, lang === 'en'), clear: () => ({ ...f, condition: '' }) });
  for (const a of f.amenities) chips.push({ key: a, label: t.amenity[a], clear: () => ({ ...f, amenities: f.amenities.filter((x) => x !== a) }) });
  if (f.ref.trim()) chips.push({ key: 'ref', label: `${t.common.ref} ${f.ref.trim()}`, clear: () => ({ ...f, ref: '' }) });
  if (!chips.length) return null;
  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`} aria-label={t.search.active}>
      {chips.map((c) => (
        <li key={c.key}>
          <button
            type="button"
            onClick={() => onChange(c.clear())}
            className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-line bg-white pl-2.5 pr-1.5 text-[0.8rem] font-medium text-ink transition-colors hover:border-ink"
          >
            {c.label}
            <X className="size-3.5" aria-label={t.common.clear} />
          </button>
        </li>
      ))}
    </ul>
  );
}
