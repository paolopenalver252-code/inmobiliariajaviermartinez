import { describe, expect, it } from 'vitest';
import { EMPTY_VALUATION, firstInvalidStep, parseAmount, validateStep, valuationMessage, type ValuationData } from './valuation';

const filled: ValuationData = {
  ...EMPTY_VALUATION,
  municipality: 'Cáceres',
  zone: 'Centro',
  type: 'Piso',
  area: '95',
  bedrooms: '3',
  bathrooms: '2',
  condition: 'Buen estado',
  elevator: 'si',
  garage: 'no',
  name: 'Persona de prueba',
  phone: '600 000 000',
  email: 'prueba@example.com',
  preference: 'whatsapp',
  privacy: true,
};

describe('parseAmount', () => {
  it('acepta formatos españoles', () => {
    expect(parseAmount('1.250')).toBe(1250);
    expect(parseAmount('90,5')).toBe(90.5);
    expect(parseAmount(' 120 ')).toBe(120);
  });
  it('devuelve null si no es un número', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
  });
});

describe('validateStep', () => {
  it('paso 1 exige provincia, municipio y tipo', () => {
    const e = validateStep(0, { ...EMPTY_VALUATION, province: '' });
    expect(e).toEqual({ province: 'required', municipality: 'required', type: 'required' });
    expect(validateStep(0, filled)).toEqual({});
  });
  it('paso 2 valida la superficie y los recuentos', () => {
    expect(validateStep(1, { ...filled, area: '' }).area).toBe('required');
    expect(validateStep(1, { ...filled, area: '5' }).area).toBe('invalidArea');
    expect(validateStep(1, { ...filled, area: '-80' }).area).toBe('invalidArea');
    expect(validateStep(1, { ...filled, bedrooms: '2.5' }).bedrooms).toBe('invalidCount');
    expect(validateStep(1, { ...filled, bathrooms: '-1' }).bathrooms).toBe('invalidCount');
    expect(validateStep(1, { ...filled, bedrooms: '' })).toEqual({});
  });
  it('paso 3 valida contacto, preferencia y privacidad', () => {
    const e = validateStep(2, { ...filled, phone: '12345', email: 'no-es-correo', preference: '', privacy: false });
    expect(e).toEqual({ phone: 'invalidPhone', email: 'invalidEmail', preference: 'required', privacy: 'acceptPrivacy' });
    expect(validateStep(2, filled)).toEqual({});
  });
  it('firstInvalidStep localiza el primer paso incompleto', () => {
    expect(firstInvalidStep(EMPTY_VALUATION)).toBe(0);
    expect(firstInvalidStep({ ...filled, area: '' })).toBe(1);
    expect(firstInvalidStep(filled)).toBe(-1);
  });
});

describe('valuationMessage', () => {
  it('compone un resumen legible sin campos vacíos', () => {
    const msg = valuationMessage(filled, {
      intro: 'Hola',
      steps: ['Inmueble', 'Características', 'Contacto'],
      fields: {
        province: 'Provincia',
        municipality: 'Municipio',
        zone: 'Zona',
        address: 'Dirección',
        type: 'Tipo',
        area: 'Superficie',
        bedrooms: 'Habitaciones',
        bathrooms: 'Baños',
        condition: 'Estado',
        elevator: 'Ascensor',
        garage: 'Garaje',
        terrace: 'Terraza',
        additional: 'Información adicional',
        name: 'Nombre',
        phone: 'Teléfono',
        email: 'Correo',
        preference: 'Preferencia',
      },
      yes: 'Sí',
      no: 'No',
      preferences: { whatsapp: 'WhatsApp' },
      m2: 'm²',
    });
    expect(msg).toContain('Superficie: 95 m²');
    expect(msg).toContain('Ascensor: Sí');
    expect(msg).toContain('Garaje: No');
    expect(msg).toContain('Preferencia: WhatsApp');
    expect(msg).not.toContain('Dirección');
    expect(msg).not.toContain('Terraza');
  });
});
