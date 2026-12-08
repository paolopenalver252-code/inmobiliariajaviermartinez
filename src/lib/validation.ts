/** Validaciones compartidas por los formularios de la demo */
export const PHONE_RE = /^(\+?34)?[6789]\d{8}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Elimina espacios, puntos y guiones de un teléfono antes de validarlo */
export const cleanPhone = (v: string) => v.replace(/[\s.()-]/g, '');
export const isValidPhone = (v: string) => PHONE_RE.test(cleanPhone(v));
export const isValidEmail = (v: string) => EMAIL_RE.test(v.trim());
