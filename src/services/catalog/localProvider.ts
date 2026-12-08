import snapshot from '../../data/catalogo-original.json';
import type { SourceRecord } from './normalize';
import type { PropertyProvider } from './provider';

/** Fecha en la que se recopiló el catálogo de la web original para la demo */
export const SNAPSHOT_DATE = '2026-12-07';

/**
 * Proveedor de la demo: catálogo real recopilado de https://www.javiermarininmobiliaria.es
 * (fichas, fotografías, gastos publicados y posición aproximada). Es de solo lectura.
 */
export const localProvider: PropertyProvider = {
  id: 'local-snapshot',
  label: 'Catálogo recopilado de la web original',
  async fetchRecords() {
    return snapshot as SourceRecord[];
  },
};

export const localSnapshotRecords = snapshot as SourceRecord[];
