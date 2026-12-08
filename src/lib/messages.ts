/**
 * Composición de mensajes de texto plano para WhatsApp o correo.
 * Comparten formato la valoración, el personal shopper y la solicitud de visita.
 */

export type MessageRow = readonly [label: string, value: string | number | null | undefined];

export interface MessageGroup {
  /** Sin título, las filas se listan sin cabecera de bloque */
  title?: string;
  rows: MessageRow[];
}

const clean = (v: MessageRow[1]) => (v === null || v === undefined ? '' : String(v).trim());

/** Introducción + bloques «— Título / Etiqueta: valor» + cierre. Omite filas vacías y bloques sin filas. */
export function composeMessage(intro: string, groups: MessageGroup[], outro?: string): string {
  const blocks = groups
    .map((g) => {
      const rows = g.rows.filter(([, v]) => clean(v)).map(([label, v]) => `${label}: ${clean(v)}`);
      if (!rows.length) return null;
      return (g.title ? [`— ${g.title}`, ...rows] : rows).join('\n');
    })
    .filter(Boolean);
  return [intro.trim(), ...blocks, outro?.trim()].filter(Boolean).join('\n\n');
}
