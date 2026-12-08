import { describe, expect, it } from 'vitest';
import { company, whatsappUrl } from '../data/company';
import { EMPTY_VISIT, VISIT_HORIZON_DAYS, VISIT_SLOTS, addDays, formatVisitDate, isSelectableDay, monthMatrix, selectableSlots, toISODate, validateVisit, visitMessage } from './visit';

// Lunes 7 de diciembre de 2026, 12:10 (hora local)
const NOW = new Date(2026, 11, 7, 12, 10);
const TODAY = '2026-12-07';
const TOMORROW = '2026-12-08';

const valid = { ...EMPTY_VISIT, date: TOMORROW, time: '10:30', name: 'Ana López', phone: '600 123 456', privacy: true };

const labels = {
  intro: (a: { title: string; ref: string; date: string; time: string; name: string }) =>
    `Hola, Javier. Me gustaría concertar una visita para el inmueble ${a.title}, con referencia ${a.ref}, el día ${a.date} a las ${a.time}. Mi nombre es ${a.name}.`,
  phone: 'Teléfono',
  email: 'Correo electrónico',
  notes: 'Observaciones',
  price: 'Precio',
  link: 'Ficha',
  outro: 'Quedo a la espera de tu confirmación.',
};

describe('calendario de visitas', () => {
  it('no permite días pasados ni fuera del horizonte', () => {
    expect(isSelectableDay('2026-12-06', NOW)).toBe(false);
    expect(isSelectableDay(TOMORROW, NOW)).toBe(true);
    expect(isSelectableDay(toISODate(addDays(NOW, VISIT_HORIZON_DAYS)), NOW)).toBe(true);
    expect(isSelectableDay(toISODate(addDays(NOW, VISIT_HORIZON_DAYS + 1)), NOW)).toBe(false);
    expect(isSelectableDay('2026-02-30', NOW)).toBe(false);
  });

  it('hoy solo ofrece horas con al menos una hora de antelación', () => {
    const slots = selectableSlots(TODAY, NOW);
    expect(slots[0]).toBe('13:30');
    expect(slots).not.toContain('13:00');
    expect(selectableSlots(TOMORROW, NOW)).toEqual(VISIT_SLOTS);
    // Pasadas las 19:00 ya no queda ninguna hora para hoy
    expect(isSelectableDay(TODAY, new Date(2026, 11, 7, 19, 30))).toBe(false);
  });

  it('monta las semanas de lunes a domingo', () => {
    const weeks = monthMatrix(2026, 11); // diciembre de 2026 empieza en martes
    expect(weeks[0][0]).toBeNull();
    expect(weeks[0][1]).toBe('2026-12-01');
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  });
});

describe('validación de la visita', () => {
  it('acepta una solicitud completa', () => {
    expect(validateVisit(valid, NOW)).toEqual({});
  });

  it('exige día, hora, nombre y apellidos, teléfono y privacidad', () => {
    const e = validateVisit(EMPTY_VISIT, NOW);
    expect(e).toMatchObject({ date: 'required', time: 'required', name: 'required', phone: 'required', privacy: 'acceptPrivacy' });
    expect(e.email).toBeUndefined();
  });

  it('rechaza fechas pasadas, horas ya pasadas, nombres sin apellido y datos mal escritos', () => {
    expect(validateVisit({ ...valid, date: '2026-12-01' }, NOW).date).toBe('pastDate');
    expect(validateVisit({ ...valid, date: TODAY, time: '12:30' }, NOW).time).toBe('unavailableTime');
    expect(validateVisit({ ...valid, name: 'Ana' }, NOW).name).toBe('fullName');
    expect(validateVisit({ ...valid, phone: '12345' }, NOW).phone).toBe('invalidPhone');
    expect(validateVisit({ ...valid, email: 'ana@' }, NOW).email).toBe('invalidEmail');
  });
});

describe('mensaje de WhatsApp', () => {
  it('incluye inmueble, referencia, fecha, hora, nombre y el resto de datos', () => {
    const msg = visitMessage(
      { ...valid, email: 'ana@example.com', notes: 'Iríamos dos personas' },
      { title: 'Piso en venta en Cáceres', ref: '144-jm', price: '52.000 €', url: 'https://example.com/inmuebles/144-jm' },
      labels,
      'es',
    );
    expect(msg.startsWith('Hola, Javier. Me gustaría concertar una visita para el inmueble Piso en venta en Cáceres, con referencia 144-jm, el día martes, 8 de diciembre de 2026 a las 10:30. Mi nombre es Ana López.')).toBe(true);
    expect(msg).toContain('Teléfono: 600 123 456');
    expect(msg).toContain('Correo electrónico: ana@example.com');
    expect(msg).toContain('Observaciones: Iríamos dos personas');
    expect(msg).toContain('Precio: 52.000 €');
    expect(msg.trim().endsWith('Quedo a la espera de tu confirmación.')).toBe(true);
  });

  it('omite los campos opcionales vacíos y abre el WhatsApp de Javier', () => {
    const msg = visitMessage(valid, { title: 'Casa', ref: '64-jm', price: '' }, labels, 'es');
    expect(msg).not.toContain('Correo electrónico');
    expect(msg).not.toContain('Observaciones');
    const url = whatsappUrl(msg);
    expect(company.whatsapp).toBe('34661712877');
    expect(url.startsWith('https://wa.me/34661712877?text=')).toBe(true);
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(msg);
  });

  it('formatea la fecha en inglés', () => {
    expect(formatVisitDate(TOMORROW, 'en')).toBe('Tuesday, 8 December 2026');
  });
});
