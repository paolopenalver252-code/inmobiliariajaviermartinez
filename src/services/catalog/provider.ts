import type { SourceRecord } from './normalize';
import type { CatalogLoadResult } from './types';

/**
 * Contrato que debe cumplir cualquier fuente de inmuebles.
 * Los componentes visuales nunca hablan con un proveedor: usan el repositorio (repository.ts).
 */
export interface PropertyProvider {
  readonly id: string;
  readonly label: string;
  /** Registros en el formato intermedio neutro, listos para normalizar */
  fetchRecords(signal?: AbortSignal): Promise<SourceRecord[]>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    readonly provider: string,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}

export class IntegrationNotConfiguredError extends ProviderError {
  constructor(provider: string, detail: string) {
    super(`La integración «${provider}» no está configurada: ${detail}`, provider);
    this.name = 'IntegrationNotConfiguredError';
  }
}

export type { CatalogLoadResult };
