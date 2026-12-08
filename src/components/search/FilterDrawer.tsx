import { RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/I18nProvider';
import { EMPTY_FILTERS, type SearchFilters } from '../../lib/search';
import { Drawer } from '../ui/Drawer';
import { AdvancedFields, LocationTypeFields, OperationToggle, PriceRoomsFields } from './FilterFields';

/** Panel completo de filtros: lateral en escritorio y hoja inferior en móvil */
export function FilterDrawer({
  open,
  onClose,
  filters,
  onChange,
  lockOperation,
  count,
}: {
  open: boolean;
  onClose: () => void;
  filters: SearchFilters;
  onChange: (f: SearchFilters) => void;
  lockOperation?: boolean;
  count: number;
}) {
  const { t } = useI18n();
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={t.search.filters}
      footer={
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onChange({ ...EMPTY_FILTERS, operation: filters.operation })}
            className="inline-flex h-12 items-center gap-2 px-2 text-[0.9rem] font-medium text-muted hover:text-ink"
          >
            <RotateCcw className="size-4" />
            {t.common.clear}
          </button>
          <button type="button" onClick={onClose} className="h-12 flex-1 rounded-[3px] bg-brand text-[0.95rem] font-semibold text-white transition-colors hover:bg-brand-600">
            {t.search.showResults(count)}
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {!lockOperation && <OperationToggle value={filters.operation} onChange={(v) => onChange({ ...filters, operation: v, priceMin: null, priceMax: null })} allowAll />}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <LocationTypeFields filters={filters} onChange={onChange} />
          <PriceRoomsFields filters={filters} onChange={onChange} />
        </div>
        <div className="border-t border-line pt-5">
          <AdvancedFields filters={filters} onChange={onChange} columns="sm:grid-cols-2" />
        </div>
      </div>
    </Drawer>
  );
}
