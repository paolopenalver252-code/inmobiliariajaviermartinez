import { normalizeRecord, type NormalizeContext, type SourceRecord } from './normalize';
import type { CatalogLoadResult, Property } from './types';
import { dedupe, validateProperty } from './validate';

/** Normaliza, valida y deduplica un lote de registros de cualquier proveedor. */
export function buildCatalog(records: SourceRecord[], ctx: NormalizeContext & { source: string }): CatalogLoadResult {
  const accepted: Property[] = [];
  const rejected: CatalogLoadResult['rejected'] = [];
  const warnings: CatalogLoadResult['warnings'] = [];

  for (const rec of records) {
    let p: Property;
    try {
      p = normalizeRecord(rec, ctx);
    } catch (e) {
      rejected.push({ id: String(rec?.ref ?? '¿sin referencia?'), issues: [{ field: '*', message: String(e), severity: 'error' }] });
      continue;
    }
    const issues = validateProperty(p);
    const errors = issues.filter((i) => i.severity === 'error');
    if (errors.length) {
      rejected.push({ id: p.ref || '¿sin referencia?', issues: errors });
      continue;
    }
    const warns = issues.filter((i) => i.severity === 'warning');
    if (warns.length) warnings.push({ id: p.ref, issues: warns });
    // Un precio anterior incoherente no se muestra como rebaja
    if (p.price.previous !== null && p.price.previous <= p.price.current) p = { ...p, price: { ...p.price, previous: null } };
    accepted.push(p);
  }

  const { unique, duplicates } = dedupe(accepted);
  return { properties: unique, rejected, warnings, duplicates, source: ctx.source, loadedAt: new Date().toISOString() };
}
