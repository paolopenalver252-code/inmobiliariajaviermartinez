import { describe, expect, it } from 'vitest';
import type { Property } from '../services/catalog/types';
import { EMPTY_FILTERS } from './search';
import { applyZone, filtersZoneKey, inZone, parseZoneKey, withoutLocation, zoneGroups, zoneKey, zoneLabel } from './zones';

/** Inmuebles ficticios de prueba: solo se rellena la ubicación */
const prop = (id: string, municipality: string, zone: string): Property =>
  ({ id, location: { province: 'Provincia de prueba', municipality, zone, street: null, approx: null } }) as Property;

const LIST = [prop('t1', 'Pueblo A', 'Centro'), prop('t2', 'Ciudad B', 'Norte'), prop('t3', 'Ciudad B', 'Este'), prop('t4', 'Ciudad B', 'Norte')];

describe('Zonas del buscador', () => {
  it('codifica y descodifica la selección', () => {
    expect(zoneKey('Ciudad B', 'Norte')).toBe('Ciudad B::Norte');
    expect(zoneKey('Ciudad B')).toBe('Ciudad B::');
    expect(zoneKey('')).toBe('');
    expect(parseZoneKey('Ciudad B::Norte')).toEqual({ municipality: 'Ciudad B', zone: 'Norte' });
    expect(parseZoneKey('Ciudad B::')).toEqual({ municipality: 'Ciudad B', zone: '' });
    expect(parseZoneKey('')).toEqual({ municipality: '', zone: '' });
  });

  it('una zona sin municipio no cuenta como selección', () => {
    expect(filtersZoneKey({ ...EMPTY_FILTERS, zone: 'Centro' })).toBe('');
    expect(filtersZoneKey({ ...EMPTY_FILTERS, municipality: 'Pueblo A', zone: 'Centro' })).toBe('Pueblo A::Centro');
  });

  it('distingue zonas con el mismo nombre en municipios distintos', () => {
    const otherCentro = prop('t5', 'Ciudad B', 'Centro');
    expect(inZone(LIST[0], 'Pueblo A::Centro')).toBe(true);
    expect(inZone(otherCentro, 'Pueblo A::Centro')).toBe(false);
    expect(inZone(otherCentro, 'Ciudad B::')).toBe(true);
    expect(inZone(otherCentro, '')).toBe(true);
  });

  it('agrupa por municipio (más inmuebles primero) y ordena las zonas', () => {
    const g = zoneGroups(LIST);
    expect(g.map((x) => [x.municipality, x.count])).toEqual([
      ['Ciudad B', 3],
      ['Pueblo A', 1],
    ]);
    expect(g[0].zones.map((z) => [z.zone, z.properties.map((p) => p.id)])).toEqual([
      ['Este', ['t3']],
      ['Norte', ['t2', 't4']],
    ]);
    expect(g[0].zones[1].key).toBe('Ciudad B::Norte');
  });

  it('aplica la selección a los filtros sin tocar el resto y la puede quitar', () => {
    const f = { ...EMPTY_FILTERS, operation: 'venta' as const, province: 'Provincia de prueba', type: 'Piso', bedrooms: 3 };
    const applied = applyZone(f, 'Ciudad B::Norte');
    expect(applied).toMatchObject({ province: '', municipality: 'Ciudad B', zone: 'Norte', type: 'Piso', bedrooms: 3 });
    expect(applyZone(applied, '')).toMatchObject({ province: '', municipality: '', zone: '' });
    expect(withoutLocation(applied)).toMatchObject({ province: '', municipality: '', zone: '', type: 'Piso' });
  });

  it('rotula la selección sin repetir el municipio', () => {
    expect(zoneLabel('Ciudad B::Norte')).toBe('Norte, Ciudad B');
    expect(zoneLabel('Ciudad B::')).toBe('Ciudad B');
    expect(zoneLabel('Ciudad B::Ciudad B')).toBe('Ciudad B');
    expect(zoneLabel('')).toBe('');
  });
});
