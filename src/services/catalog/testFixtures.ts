/**
 * DATOS DE PRUEBA FICTICIOS — no representan inmuebles reales.
 * Se usan solo para probar la sincronización (tests y página «Datos del catálogo»).
 * Todas las referencias empiezan por TEST- y nunca se mezclan con el catálogo real.
 */
import type { SourceRecord } from './normalize';

const base: SourceRecord = {
  operation: 'venta',
  status: 'disponible',
  type: 'Piso',
  province: 'Provincia de prueba',
  municipality: 'Municipio de prueba',
  zone: 'Zona de prueba',
  area: 100,
  bedrooms: 3,
  bathrooms: 2,
  description: ['Registro ficticio para pruebas de sincronización. No es un inmueble real.'],
};

/** Estado «actual» de prueba (como si ya estuviera publicado) */
export const TEST_CURRENT: SourceRecord[] = [
  { ...base, ref: 'TEST-001', sourceId: 'test-1', price: 100000, updatedAt: '2026-01-01' },
  { ...base, ref: 'TEST-002', sourceId: 'test-2', price: 150000, updatedAt: '2026-01-01' },
  { ...base, ref: 'TEST-003', sourceId: 'test-3', price: 700, operation: 'alquiler', updatedAt: '2026-01-01' },
  { ...base, ref: 'TEST-004', sourceId: 'test-4', price: 90000, updatedAt: '2026-01-01' },
];

/**
 * Lote «entrante» de prueba: bajada de precio (TEST-001), paso a reservado (TEST-002),
 * modificación de superficie y descripción (TEST-003), retirada (TEST-004 no llega),
 * alta (TEST-005), un duplicado de TEST-005 y un registro inválido (TEST-006, sin precio).
 */
export const TEST_INCOMING: SourceRecord[] = [
  { ...base, ref: 'TEST-001', sourceId: 'test-1', price: 95000, updatedAt: '2026-02-01' },
  { ...base, ref: 'TEST-002', sourceId: 'test-2', price: 150000, status: 'reservado', updatedAt: '2026-02-01' },
  {
    ...base,
    ref: 'TEST-003',
    sourceId: 'test-3',
    price: 700,
    operation: 'alquiler',
    area: 105,
    description: ['Registro ficticio para pruebas de sincronización (descripción modificada). No es un inmueble real.'],
    updatedAt: '2026-02-01',
  },
  { ...base, ref: 'TEST-005', sourceId: 'test-5', price: 120000, updatedAt: '2026-02-01' },
  { ...base, ref: 'TEST-005', sourceId: 'test-5', price: 120000, updatedAt: '2026-01-15' },
  { ...base, ref: 'TEST-006', sourceId: 'test-6', price: 0, updatedAt: '2026-02-01' },
];
