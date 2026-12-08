import { describe, expect, it, vi } from 'vitest';
import { configFromEnv, createInmobigramaProvider, extractItems, mapRecords, missingConfiguration } from './inmobigramaAdapter';
import { localSnapshotRecords, SNAPSHOT_DATE } from './localProvider';
import { buildCatalog } from './pipeline';
import { IntegrationNotConfiguredError } from './provider';
import { applySyncPlan, computeSyncPlan, planIsEmpty } from './sync';
import { TEST_CURRENT, TEST_INCOMING } from './testFixtures';

const real = () => buildCatalog(localSnapshotRecords, { system: 'web-original', retrievedAt: SNAPSHOT_DATE, source: 'local-snapshot' });
const test = (records: typeof TEST_CURRENT) => buildCatalog(records, { system: 'test', retrievedAt: '2026-02-01', source: 'test' });

describe('catálogo real (copia local de la web original)', () => {
  it('carga los 12 inmuebles sin rechazos ni duplicados', () => {
    const r = real();
    expect(r.properties).toHaveLength(12);
    expect(r.rejected).toEqual([]);
    expect(r.duplicates).toEqual([]);
  });
  it('conserva estados, precios y gastos publicados', () => {
    const byRef = new Map(real().properties.map((p) => [p.ref, p]));
    expect(byRef.get('144-jm')?.price.current).toBe(52000);
    expect(byRef.get('144-jm')?.purchaseCosts).toEqual({ notary: 600, registry: 400, agency: 300, taxes: 4160, appraisal: 600 });
    expect(byRef.get('143-jm')?.status).toBe('reservado');
    expect(byRef.get('139-jm')?.status).toBe('vendido');
    expect(byRef.get('145-jm')?.operation).toBe('alquiler');
    expect(byRef.get('145-jm')?.purchaseCosts).toBeNull();
  });
  it('no inventa coordenadas: 135-jm no tiene ubicación publicada', () => {
    const p = real().properties.find((x) => x.ref === '135-jm');
    expect(p?.location.approx).toBeNull();
  });
});

describe('validación y duplicados', () => {
  it('rechaza registros sin precio y descarta duplicados quedándose con el más reciente', () => {
    const r = test(TEST_INCOMING);
    expect(r.rejected.map((x) => x.id)).toEqual(['TEST-006']);
    expect(r.duplicates).toEqual(['TEST-005']);
    expect(r.properties.find((p) => p.ref === 'TEST-005')?.updatedAt).toBe('2026-02-01');
  });
  it('ignora un precio anterior que no sea superior al actual', () => {
    const r = test([{ ...TEST_CURRENT[0], previousPrice: 90000 }]);
    expect(r.properties[0].price.previous).toBeNull();
    expect(r.warnings[0].issues.some((i) => i.field === 'price.previous')).toBe(true);
  });
});

describe('sincronización', () => {
  it('detecta altas, modificaciones, cambios de precio y estado y retiradas', () => {
    const current = test(TEST_CURRENT).properties;
    const incoming = test(TEST_INCOMING).properties;
    const plan = computeSyncPlan(current, incoming);
    expect(plan.added.map((p) => p.ref)).toEqual(['TEST-005']);
    expect(plan.priceChanges.map((c) => [c.property.ref, c.from, c.to])).toEqual([['TEST-001', 100000, 95000]]);
    expect(plan.statusChanges.map((c) => [c.property.ref, c.from, c.to])).toEqual([['TEST-002', 'disponible', 'reservado']]);
    expect(plan.updated.map((u) => [u.property.ref, u.fields])).toEqual([['TEST-003', ['surface', 'description']]]);
    expect(plan.removed.map((p) => p.ref)).toEqual(['TEST-004']);
  });
  it('aplica el plan sin modificar las listas originales y conserva la rebaja', () => {
    const current = test(TEST_CURRENT).properties;
    const incoming = test(TEST_INCOMING).properties;
    const before = JSON.stringify(current);
    const beforeIn = JSON.stringify(incoming);
    const next = applySyncPlan(current, incoming, computeSyncPlan(current, incoming));
    expect(JSON.stringify(current)).toBe(before);
    expect(JSON.stringify(incoming)).toBe(beforeIn);
    expect(next.map((p) => p.ref).sort()).toEqual(['TEST-001', 'TEST-002', 'TEST-003', 'TEST-005']);
    expect(next.find((p) => p.ref === 'TEST-001')?.price).toMatchObject({ current: 95000, previous: 100000 });
  });
  it('el catálogo real comparado consigo mismo no genera cambios ni se modifica', () => {
    const a = real().properties;
    const snapshot = JSON.stringify(a);
    const plan = computeSyncPlan(a, real().properties);
    expect(planIsEmpty(plan)).toBe(true);
    expect(plan.unchanged).toBe(12);
    expect(JSON.stringify(a)).toBe(snapshot);
  });
});

describe('adaptador de Inmobigrama (sin conexión)', () => {
  it('sin configuración informa de lo que falta y no hace peticiones', async () => {
    const spy = vi.spyOn(globalThis, 'fetch');
    const provider = createInmobigramaProvider(configFromEnv({}));
    await expect(provider.fetchRecords()).rejects.toBeInstanceOf(IntegrationNotConfiguredError);
    expect(spy).not.toHaveBeenCalled();
    expect(missingConfiguration({})).toEqual(['feedUrl', 'format', 'recordsPath', 'fieldMap']);
    spy.mockRestore();
  });
  it('mapea elementos genéricos al formato neutro con un mapeo de PRUEBA', () => {
    // Estructura y nombres de campo ficticios: NO corresponden al formato real de Inmobigrama.
    const payload = { test_items: [{ test_ref: 'TEST-100', test_price: '99000', test_place: { town: 'Municipio de prueba' } }] };
    const items = extractItems(payload, { format: 'json', recordsPath: 'test_items' });
    const records = mapRecords(items, {
      ref: 'test_ref',
      price: (i) => Number(i.test_price),
      municipality: 'test_place.town',
      province: () => 'Provincia de prueba',
    });
    expect(records).toEqual([{ ref: 'TEST-100', price: 99000, municipality: 'Municipio de prueba', province: 'Provincia de prueba' }]);
    const r = test(records);
    expect(r.properties[0]).toMatchObject({ ref: 'TEST-100', price: { current: 99000 } });
  });
  it('un export sin la lista esperada produce un error controlado', () => {
    expect(() => extractItems({}, { format: 'json', recordsPath: 'no.existe' })).toThrow(/No se encontró una lista/);
  });
});
