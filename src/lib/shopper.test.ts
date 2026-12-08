import { describe, expect, it } from 'vitest';
import { EMPTY_FILTERS } from './search';
import { EMPTY_SHOPPER, SHOPPER_STEP_COUNT, shopperFromFilters, shopperMessage, validateShopperStep, type ShopperData, type ShopperLabels } from './shopper';

const CONDITIONS = ['A estrenar', 'Buen estado', 'Para reformar'];

const complete: ShopperData = {
  ...EMPTY_SHOPPER,
  municipality: 'Cáceres',
  zones: 'Centro, Cánovas',
  type: 'Piso',
  budgetMin: '90.000',
  budgetMax: '150000 €',
  financing: 'si',
  timeframe: '3-6',
  bedrooms: '3',
  bathrooms: '2',
  areaMin: '90',
  garage: 'imprescindible',
  elevator: 'preferible',
  condition: 'Buen estado',
  mustHave: 'Exterior',
  name: 'Ana López',
  phone: '600123456',
  email: 'ana@example.com',
  preference: 'whatsapp',
  privacy: true,
};

const labels: ShopperLabels = {
  intro: 'Hola, Javier. Me gustaría contar con tu servicio de Personal Shopper Inmobiliario.',
  steps: ['Ubicación y operación', 'Presupuesto', 'Características', 'Contacto'],
  fields: {
    buyer: 'Compras como',
    province: 'Provincia',
    municipality: 'Municipio',
    zones: 'Zonas o barrios',
    type: 'Tipo de inmueble',
    budgetMin: 'Presupuesto mínimo',
    budgetMax: 'Presupuesto máximo',
    financing: 'Financiación',
    timeframe: 'Plazo de compra',
    bedrooms: 'Habitaciones',
    bathrooms: 'Baños',
    areaMin: 'Superficie mínima',
    garage: 'Garaje',
    elevator: 'Ascensor',
    terrace: 'Terraza',
    garden: 'Jardín',
    condition: 'Estado',
    mustHave: 'Imprescindible',
    notes: 'Observaciones',
    name: 'Nombre',
    phone: 'Teléfono',
    email: 'Correo',
    preference: 'Preferencia',
  },
  buyers: { particular: 'Particular', empresa: 'Empresa' },
  financing: { si: 'Sí', no: 'No', nose: 'Aún no lo sé' },
  timeframes: { lt3: '< 3 meses', '3-6': '3–6 meses', '6-12': '6–12 meses', gt12: '> 12 meses', open: 'Sin plazo' },
  needs: { imprescindible: 'Imprescindible', preferible: 'Preferible', indiferente: 'Indiferente' },
  preferences: { phone: 'Llamada', whatsapp: 'WhatsApp', email: 'Correo' },
  type: (t) => t,
  euro: (n) => `${n.toLocaleString('es-ES', { useGrouping: true })} €`,
  m2: 'm²',
};

describe('Personal shopper: validación por pasos', () => {
  it('acepta una búsqueda completa', () => {
    for (let s = 0; s < SHOPPER_STEP_COUNT; s++) expect(validateShopperStep(s, complete)).toEqual({});
  });

  it('paso 1 exige provincia, municipio y tipo', () => {
    expect(validateShopperStep(0, { ...EMPTY_SHOPPER, province: '' })).toEqual({ province: 'required', municipality: 'required', type: 'required' });
  });

  it('paso 2 exige presupuesto máximo y financiación, y que el mínimo no supere al máximo', () => {
    expect(validateShopperStep(1, EMPTY_SHOPPER)).toEqual({ budgetMax: 'required', financing: 'required' });
    expect(validateShopperStep(1, { ...complete, budgetMax: 'mucho' }).budgetMax).toBe('invalidBudget');
    expect(validateShopperStep(1, { ...complete, budgetMin: '200.000' }).budgetMin).toBe('budgetOrder');
  });

  it('paso 3 solo valida el formato de los datos opcionales', () => {
    expect(validateShopperStep(2, EMPTY_SHOPPER)).toEqual({});
    expect(validateShopperStep(2, { ...complete, bedrooms: '2,5', areaMin: '5' })).toEqual({ bedrooms: 'invalidCount', areaMin: 'invalidArea' });
  });

  it('paso 4 exige contacto válido, preferencia y privacidad', () => {
    expect(validateShopperStep(3, EMPTY_SHOPPER)).toEqual({ name: 'required', phone: 'required', email: 'required', preference: 'required', privacy: 'acceptPrivacy' });
    expect(validateShopperStep(3, { ...complete, phone: '123', email: 'x@' })).toMatchObject({ phone: 'invalidPhone', email: 'invalidEmail' });
  });
});

describe('Personal shopper: filtros y mensaje', () => {
  it('conserva los filtros de una búsqueda de compra sin resultados', () => {
    const pre = shopperFromFilters(
      { ...EMPTY_FILTERS, operation: 'venta', municipality: 'Cáceres', zone: 'Centro', type: 'Casa', priceMax: 150000, bedrooms: 3, areaMin: 100, condition: 'Nuevo', amenities: ['garage', 'storage'] },
      CONDITIONS,
      (c) => c,
    );
    expect(pre).toEqual({ municipality: 'Cáceres', zones: 'Centro', type: 'Casa', budgetMax: '150000', bedrooms: '3', areaMin: '100', condition: 'A estrenar', garage: 'imprescindible' });
  });

  it('normaliza el tipo de inmueble escrito en minúsculas en la URL', () => {
    expect(shopperFromFilters({ ...EMPTY_FILTERS, type: 'casa' }, CONDITIONS, (c) => c).type).toBe('Casa');
    expect(shopperFromFilters({ ...EMPTY_FILTERS, type: 'ático' }, CONDITIONS, (c) => c).type).toBe('Ático');
  });

  it('no usa precios de alquiler como presupuesto y guarda estados sin equivalencia como imprescindibles', () => {
    const pre = shopperFromFilters({ ...EMPTY_FILTERS, operation: 'alquiler', priceMax: 600, condition: 'Reformado' }, CONDITIONS, (c) => c);
    expect(pre.budgetMax).toBeUndefined();
    expect(pre.mustHave).toBe('Reformado');
  });

  it('no repite la unidad en la etiqueta cuando el valor ya la lleva', () => {
    const msg = shopperMessage(complete, { ...labels, fields: { ...labels.fields, budgetMax: 'Presupuesto máximo (€)', areaMin: 'Superficie mínima (m²)' } });
    expect(msg).toContain('Presupuesto máximo: 150.000 €');
    expect(msg).toContain('Superficie mínima: 90 m²');
  });

  it('compone el mensaje por bloques y omite lo que está vacío', () => {
    const msg = shopperMessage(complete, labels);
    expect(msg.startsWith(labels.intro)).toBe(true);
    expect(msg).toContain('— Ubicación y operación\nCompras como: Particular\nProvincia: Cáceres\nMunicipio: Cáceres\nZonas o barrios: Centro, Cánovas\nTipo de inmueble: Piso');
    expect(msg).toContain('Presupuesto máximo: 150.000 €');
    expect(msg).toContain('Garaje: Imprescindible');
    expect(msg).not.toContain('Jardín');
    expect(msg).not.toContain('Terraza');
    expect(msg).toContain('— Contacto\nNombre: Ana López');
  });
});
