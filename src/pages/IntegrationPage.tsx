import { ArrowRight, CircleAlert, FlaskConical, LoaderCircle, PlugZap } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { Button } from '../components/ui/Button';
import { PlainHeader } from '../components/ui/PageHero';
import { useI18n } from '../i18n/I18nProvider';
import { formatEuro } from '../lib/format';
import { useSeo } from '../lib/seo';
import { configFromEnv, createInmobigramaProvider, missingConfiguration } from '../services/catalog/inmobigramaAdapter';
import { SNAPSHOT_DATE } from '../services/catalog/localProvider';
import { buildCatalog } from '../services/catalog/pipeline';
import { getCatalogState, subscribeCatalog } from '../services/catalog/repository';
import { computeSyncPlan, type SyncPlan } from '../services/catalog/sync';
import { TEST_CURRENT, TEST_INCOMING } from '../services/catalog/testFixtures';

/** Campos del modelo `Property` (src/services/catalog/types.ts) */
const MODEL_FIELDS = [
  'id · ref · sourceId',
  'operation',
  'price.current · price.previous',
  'status · isNew',
  'type',
  'location (province, municipality, zone, street, approx)',
  'surface · rooms · floor',
  'amenities · features',
  'description.es · description.en',
  'media.photos · media.videos · media.virtualTours',
  'energy',
  'purchaseCosts',
  'documentation',
  'updatedAt · source',
];

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: 'brand' }) {
  return (
    <div className="border-t border-ink pt-4">
      <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className={`font-display num mt-2 text-[2rem] leading-none font-semibold ${tone === 'brand' ? 'text-brand' : ''}`}>{value}</dd>
    </div>
  );
}

/**
 * Página técnica (no enlazada desde la navegación principal): estado del origen de datos,
 * conector de Inmobigrama sin configurar y prueba de sincronización con datos ficticios.
 */
export default function IntegrationPage() {
  const { t, lang } = useI18n();
  const it = t.integration;
  useSeo({ title: t.seo.integration });
  const state = useSyncExternalStore(subscribeCatalog, getCatalogState, getCatalogState);
  const config = configFromEnv();
  const missing = missingConfiguration(config);
  const [check, setCheck] = useState<{ busy: boolean; message?: string }>({ busy: false });
  const [sync, setSync] = useState<{ plan: SyncPlan; rejected: string[]; duplicates: string[] } | null>(null);

  const checkConnector = async () => {
    setCheck({ busy: true });
    try {
      const records = await createInmobigramaProvider(config).fetchRecords();
      setCheck({ busy: false, message: `${records.length} registros` });
    } catch (e) {
      setCheck({ busy: false, message: e instanceof Error ? e.message : String(e) });
    }
  };

  const runSync = () => {
    const ctx = { system: 'test' as const, retrievedAt: new Date().toISOString(), source: 'test' };
    const current = buildCatalog(TEST_CURRENT, ctx);
    const incoming = buildCatalog(TEST_INCOMING, ctx);
    setSync({
      plan: computeSyncPlan(current.properties, incoming.properties),
      rejected: incoming.rejected.map((r) => `${r.id}: ${r.issues.map((i) => i.message).join(', ')}`),
      duplicates: incoming.duplicates,
    });
  };

  const syncRows: [string, string[]][] = sync
    ? [
        [it.syncAdded, sync.plan.added.map((p) => p.ref)],
        [it.syncPrice, sync.plan.priceChanges.map((c) => `${c.property.ref}: ${formatEuro(c.from, lang)} → ${formatEuro(c.to, lang)}`)],
        [it.syncStatus, sync.plan.statusChanges.map((c) => `${c.property.ref}: ${t.status[c.from]} → ${t.status[c.to]}`)],
        [it.syncUpdated, sync.plan.updated.map((u) => `${u.property.ref}: ${u.fields.join(', ')}`)],
        [it.syncRemoved, sync.plan.removed.map((p) => p.ref)],
        [it.rejectedIn, sync.rejected],
        [it.duplicatesIn, sync.duplicates],
      ]
    : [];

  return (
    <>
      <PlainHeader eyebrow={it.eyebrow} title={[it.title]} text={it.intro} />

      <section className="container-x py-14">
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
          <div className="border-t border-ink pt-4 sm:col-span-2">
            <dt className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">{it.source}</dt>
            <dd className="mt-2 text-[1.05rem] font-semibold">{state.source === 'local-snapshot' ? it.sourceLocal : state.source}</dd>
            <dd className="mt-1 text-[0.85rem] text-muted">
              {it.loadedAt}: {SNAPSHOT_DATE}
            </dd>
          </div>
          <Stat label={it.loaded} value={state.properties.length} />
          <Stat label={it.rejected} value={state.rejected.length} />
          <Stat label={it.warnings} value={state.warnings.length} />
          <Stat label={it.duplicates} value={state.duplicates.length} />
        </dl>

        <h2 className="font-display mt-16 text-[1.6rem] font-semibold">{it.pipelineTitle}</h2>
        <ol className="mt-5 flex flex-wrap items-center gap-2 text-[0.9rem] font-semibold">
          {it.pipeline.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              <span className={`rounded-[3px] px-3 py-2 ${i === 0 || i === it.pipeline.length - 1 ? 'bg-ink text-white' : 'border border-line bg-white'}`}>{step}</span>
              {i < it.pipeline.length - 1 && <ArrowRight className="size-4 text-brand" />}
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-10 lg:grid-cols-2">
          {/* Conector de Inmobigrama */}
          <div className="border border-line p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <PlugZap className="size-5 text-brand" />
              <h2 className="font-display text-[1.4rem] font-semibold">{it.inmobigrama}</h2>
            </div>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-2/85">{it.notConfigured}</p>
            {missing.length > 0 && (
              <p className="mt-4 text-[0.85rem] text-muted">
                {it.missing}: <code className="text-ink">{missing.join(', ')}</code>
              </p>
            )}
            <Button variant="outline" size="sm" className="mt-6" onClick={checkConnector} disabled={check.busy} icon={check.busy ? <LoaderCircle className="size-4 animate-spin" /> : undefined}>
              {check.busy ? it.checking : it.checkConnector}
            </Button>
            {check.message && (
              <p className="mt-4 flex gap-2 border-l-2 border-brand bg-bone p-3 text-[0.85rem] leading-snug" role="status">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-brand" />
                {check.message}
              </p>
            )}
          </div>

          {/* Modelo de datos */}
          <div className="border border-line p-6 sm:p-8">
            <h2 className="font-display text-[1.4rem] font-semibold">{it.modelTitle}</h2>
            <p className="mt-2 text-[0.92rem] text-muted">{it.modelText}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {MODEL_FIELDS.map((f) => (
                <li key={f} className="rounded-[3px] bg-bone px-2.5 py-1.5 font-mono text-[0.75rem] text-ink-2">
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Prueba de sincronización */}
        <div className="mt-10 border border-line p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <FlaskConical className="size-5 text-brand" />
                <h2 className="font-display text-[1.4rem] font-semibold">{it.syncTitle}</h2>
                <span className="rounded-[2px] bg-brand-50 px-2 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-brand-700">{it.testBadge}</span>
              </div>
              <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-2/85">{it.syncText}</p>
            </div>
            <Button variant="dark" size="sm" onClick={runSync}>
              {it.syncRun}
            </Button>
          </div>
          {sync && (
            <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {syncRows.map(([label, rows]) => (
                <div key={label} className="border-t border-line pt-3">
                  <dt className="flex items-baseline justify-between text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
                    {label}
                    <span className="num text-[1rem] text-ink">{rows.length}</span>
                  </dt>
                  <dd className="mt-2 space-y-1 font-mono text-[0.78rem] text-ink-2">{rows.length ? rows.map((r) => <p key={r}>{r}</p>) : <p className="text-muted">{it.syncNone}</p>}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Avisos */}
        <div className="mt-10">
          <h2 className="font-display text-[1.4rem] font-semibold">{it.warningsTitle}</h2>
          {state.warnings.length ? (
            <ul className="mt-4 divide-y divide-line border-y border-line text-[0.88rem]">
              {state.warnings.map((w) => (
                <li key={w.id} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr]">
                  <span className="num font-semibold">{w.id}</span>
                  <span className="text-ink-2">{w.issues.map((i) => i.message).join(' · ')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[0.9rem] text-muted">{it.noWarnings}</p>
          )}
        </div>
      </section>
    </>
  );
}
