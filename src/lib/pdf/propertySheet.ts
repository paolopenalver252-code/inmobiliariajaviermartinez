/**
 * Genera la ficha comercial en PDF de un inmueble (dossier A4) con sus datos reales.
 * jsPDF y el generador de QR se cargan bajo demanda, solo al pulsar «Descargar ficha PDF».
 */
import { company } from '../../data/company';
import { translateFeature } from '../../i18n/features';
import type { Dict } from '../../i18n/es';
import type { Lang, Property } from '../../services/catalog/types';
import { formatEuro, formatNumber, formatPrice } from '../format';
import { sumCosts } from '../mortgage';
import { locationLine, propertyTitle, typeLabel } from '../property';

const RED: [number, number, number] = [225, 0, 30];
const INK: [number, number, number] = [20, 19, 18];
const MUTED: [number, number, number] = [108, 104, 98];
const LINE: [number, number, number] = [227, 222, 213];
const BONE: [number, number, number] = [245, 242, 236];
const ENERGY: Record<string, [number, number, number]> = {
  A: [15, 138, 60],
  B: [63, 165, 53],
  C: [155, 195, 28],
  D: [240, 213, 0],
  E: [242, 162, 15],
  F: [226, 96, 27],
  G: [215, 22, 27],
};

/** Texto compatible con la codificación de las fuentes estándar de PDF */
const pdfText = (s: string) =>
  s
    .replace(/₂/g, '2')
    .replace(/[≥]/g, '>=')
    .replace(/[≤]/g, '<=')
    .replace(/[  ]/g, ' ')
    .replace(/[“”]/g, '"')
    .replace(/[^\u0000-ÿ€’‘—–…•]/g, '');

interface Img {
  data: string;
  w: number;
  h: number;
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });
}

/** Recorta la imagen al formato indicado (object-fit: cover) y la convierte a JPEG */
async function coverJpeg(src: string, ratio: number, maxW = 1400): Promise<Img | null> {
  try {
    const img = await loadImage(src);
    const ir = img.naturalWidth / img.naturalHeight;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (ir > ratio) sw = sh * ratio;
    else sh = sw / ratio;
    const sx = (img.naturalWidth - sw) / 2;
    const sy = (img.naturalHeight - sh) / 2;
    const w = Math.min(maxW, Math.round(sw));
    const h = Math.round(w / ratio);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    return { data: c.toDataURL('image/jpeg', 0.82), w, h };
  } catch {
    return null;
  }
}

async function pngData(src: string): Promise<Img | null> {
  try {
    const img = await loadImage(src);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    c.getContext('2d')!.drawImage(img, 0, 0);
    return { data: c.toDataURL('image/png'), w: img.naturalWidth, h: img.naturalHeight };
  } catch {
    return null;
  }
}

export interface SheetOptions {
  lang: Lang;
  t: Dict;
  /** URL pública de la ficha (destino del código QR) */
  url: string;
  generatedAt?: Date;
}

export async function buildPropertySheet(p: Property, { lang, t, url, generatedAt = new Date() }: SheetOptions) {
  const [{ jsPDF }, qrMod] = await Promise.all([import('jspdf'), import('qrcode-generator')]);
  const qrcode = qrMod.default;

  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const W = 210;
  const H = 297;
  const M = 16;
  const CW = W - M * 2;
  const title = propertyTitle(p, t);
  const L = lang === 'en';
  const dateStr = new Intl.DateTimeFormat(L ? 'en-GB' : 'es-ES', { day: '2-digit', month: 'long', year: 'numeric' }).format(generatedAt);
  const closed = p.status === 'vendido' || p.status === 'alquilado';

  const photos = p.media.photos;
  const [logo, main, ...extras] = await Promise.all([
    pngData('/images/marca/logo.png'),
    photos[0] ? coverJpeg(photos[0].src, 16 / 9) : Promise.resolve(null),
    ...photos.slice(1, 4).map((ph) => coverJpeg(ph.thumb, 4 / 3, 700)),
  ]);

  const setColor = (c: [number, number, number]) => doc.setTextColor(c[0], c[1], c[2]);
  const font = (style: 'normal' | 'bold', size: number, color: [number, number, number] = INK) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    setColor(color);
  };
  const text = (s: string, x: number, y: number, opts?: Parameters<typeof doc.text>[3]) => doc.text(pdfText(s), x, y, opts);

  const footer = () => {
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.2);
      doc.line(M, H - 14, W - M, H - 14);
      font('normal', 7.5, MUTED);
      text(`${company.name} · ${t.contact.licence} · ${company.phone} · ${company.email}`, M, H - 9);
      text(`${L ? 'Generated on' : 'Documento generado el'} ${dateStr} · ${i}/${n}`, W - M, H - 9, { align: 'right' });
      font('normal', 6.5, MUTED);
      text(L ? 'Indicative, non-contractual information.' : 'Información orientativa y no contractual.', W - M, H - 5.5, { align: 'right' });
    }
  };

  // ── Cabecera ─────────────────────────────────────────────
  if (logo) doc.addImage(logo.data, 'PNG', M, 10, 26, (26 * logo.h) / logo.w);
  font('bold', 8, RED);
  text((L ? 'PROPERTY SHEET' : 'FICHA DEL INMUEBLE').split('').join(' '), W - M, 16, { align: 'right' });
  font('bold', 13, INK);
  text(`${t.common.ref} ${p.ref}`, W - M, 23, { align: 'right' });
  font('normal', 8, MUTED);
  text(dateStr, W - M, 28.5, { align: 'right' });
  doc.setFillColor(...RED);
  doc.rect(M, 37, CW, 0.9, 'F');

  // ── Título ───────────────────────────────────────────────
  let y = 49;
  font('bold', 18, INK);
  const titleLines = doc.splitTextToSize(pdfText(title), CW);
  doc.text(titleLines, M, y);
  y += titleLines.length * 7.5;
  font('normal', 10, MUTED);
  text(locationLine(p), M, y);
  y += 6;

  // ── Fotografía principal ─────────────────────────────────
  const mainH = (CW * 9) / 16;
  if (main) doc.addImage(main.data, 'JPEG', M, y, CW, mainH);
  else {
    doc.setFillColor(...BONE);
    doc.rect(M, y, CW, mainH, 'F');
  }
  // etiqueta de estado
  const badge = closed ? t.status[p.status] : p.status === 'reservado' ? t.status.reservado : p.isNew ? t.status.nuevo : null;
  if (badge) {
    font('bold', 8, [255, 255, 255]);
    const bw = doc.getTextWidth(pdfText(badge.toUpperCase())) + 8;
    doc.setFillColor(...(closed ? INK : RED));
    doc.rect(M + 5, y + 5, bw, 7.5, 'F');
    text(badge.toUpperCase(), M + 9, y + 10);
  }
  y += mainH + 3;

  // ── Fotografías adicionales ──────────────────────────────
  const valid = extras.filter(Boolean) as Img[];
  if (valid.length) {
    const gap = 3;
    const tw = (CW - gap * 2) / 3;
    const th = tw * (titleLines.length > 1 ? 0.62 : 0.75);
    valid.forEach((im, i) => doc.addImage(im.data, 'JPEG', M + i * (tw + gap), y, tw, th));
    y += th + 7;
  } else y += 4;

  // ── Precio y datos principales ───────────────────────────
  const priceBoxH = 24;
  doc.setFillColor(...BONE);
  doc.rect(M, y, CW, priceBoxH, 'F');
  doc.setFillColor(...RED);
  doc.rect(M, y, 1.6, priceBoxH, 'F');
  font('normal', 7.5, MUTED);
  text((p.operation === 'alquiler' ? (L ? 'MONTHLY RENT' : 'RENTA MENSUAL') : L ? 'PRICE' : 'PRECIO').split('').join(' '), M + 7, y + 7.5);
  font('bold', 22, closed ? MUTED : INK);
  text(formatPrice(p, lang), M + 7, y + 17.5);
  if (p.price.previous && p.price.previous > p.price.current && !closed) {
    const pw = doc.getTextWidth(pdfText(formatPrice(p, lang)));
    font('normal', 10, MUTED);
    const prev = formatEuro(p.price.previous, lang);
    const px = M + 7 + pw + 5;
    text(prev, px, y + 17.5);
    const prevW = doc.getTextWidth(pdfText(prev));
    doc.setDrawColor(...MUTED);
    doc.line(px, y + 16.2, px + prevW, y + 16.2);
    const pct = Math.round((1 - p.price.current / p.price.previous) * 100);
    font('bold', 9, RED);
    text(`-${pct} %`, px + prevW + 3, y + 17.5);
  }
  // datos a la derecha
  const facts = [
    p.surface.built !== null && [`${formatNumber(p.surface.built, lang)} m²`, t.property.built],
    p.rooms.bedrooms !== null && [String(p.rooms.bedrooms), t.common.bedrooms],
    p.rooms.bathrooms !== null && [String(p.rooms.bathrooms), t.common.bathrooms],
    p.floor !== null && [`${p.floor}ª`, t.property.floor],
  ].filter(Boolean) as [string, string][];
  const fx0 = M + CW * 0.48;
  const fw = (CW * 0.52 - 4) / Math.max(facts.length, 1);
  facts.forEach(([v, l], i) => {
    const x = fx0 + i * fw;
    font('bold', 13, INK);
    text(v, x, y + 13);
    font('normal', 7.5, MUTED);
    text(l, x, y + 18.5);
  });
  y += priceBoxH;

  // ── Banda de contacto con QR (pie de la portada) ─────────
  const bandH = 27;
  const by = Math.max(y + 5, H - 16 - bandH);
  doc.setFillColor(...INK);
  doc.rect(M, by, CW, bandH, 'F');
  doc.setFillColor(...RED);
  doc.rect(M, by, CW, 1, 'F');
  font('bold', 7, [255, 255, 255]);
  text((L ? 'CONTACT' : 'CONTACTO').split('').join(' '), M + 7, by + 7.5);
  font('bold', 12, [255, 255, 255]);
  text(`${company.agent} · ${company.name}`, M + 7, by + 14);
  font('normal', 8.5, [220, 220, 220]);
  text(`${L ? 'Phone and WhatsApp' : 'Teléfono y WhatsApp'}: ${company.phone}  ·  ${company.email}`, M + 7, by + 19.5);
  text(`${company.address.street}, ${company.address.postalCode} ${company.address.city}`, M + 7, by + 24);
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const count = qr.getModuleCount();
  const qs = 21;
  const qx = W - M - qs - 3;
  const qy = by + (bandH - qs) / 2 + 0.5;
  doc.setFillColor(255, 255, 255);
  doc.rect(qx - 1.5, qy - 1.5, qs + 3, qs + 3, 'F');
  const cell = qs / count;
  doc.setFillColor(...INK);
  for (let r = 0; r < count; r++) for (let c2 = 0; c2 < count; c2++) if (qr.isDark(r, c2)) doc.rect(qx + c2 * cell, qy + r * cell, cell + 0.02, cell + 0.02, 'F');
  doc.link(qx, qy, qs, qs, { url });
  font('normal', 7, [200, 200, 200]);
  text(L ? 'Scan to view' : 'Escanea para ver', qx - 4, by + bandH / 2, { align: 'right' });
  text(L ? 'this listing online' : 'la ficha en línea', qx - 4, by + bandH / 2 + 3.6, { align: 'right' });

  // ── Página 2: descripción y características ──────────────
  doc.addPage();
  y = 22;
  const section = (label: string) => {
    if (y > H - 40) {
      doc.addPage();
      y = 22;
    }
    font('bold', 8, RED);
    text(label.toUpperCase().split('').join(' '), M, y);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.2);
    doc.line(M, y + 2.5, W - M, y + 2.5);
    y += 9;
  };
  const paragraph = (s: string, size = 9.5, color: [number, number, number] = INK, lh = 4.6) => {
    font('normal', size, color);
    const lines = doc.splitTextToSize(pdfText(s), CW);
    for (const ln of lines) {
      if (y > H - 22) {
        doc.addPage();
        y = 22;
        font('normal', size, color);
      }
      doc.text(ln, M, y);
      y += lh;
    }
  };

  section(t.property.description);
  if (L && !p.description.en) {
    paragraph(t.property.descriptionOriginal, 8.5, MUTED);
    y += 1.5;
  }
  const desc = (L && p.description.en) || p.description.es || [];
  desc.forEach((d) => {
    paragraph(d);
    y += 2;
  });
  y += 4;

  const groups = (['property', 'building', 'extras'] as const).filter((g) => p.features[g].length);
  if (groups.length) {
    section(L ? 'Features and equipment' : 'Características y equipamiento');
    const colW = (CW - 8) / 3;
    const startY = y;
    let maxY = y;
    groups.forEach((g, gi) => {
      let cy = startY;
      const x = M + gi * (colW + 4);
      font('bold', 8.5, INK);
      text(t.property.groups[g], x, cy);
      cy += 5.5;
      font('normal', 8.5, INK);
      for (const f of p.features[g]) {
        const lines = doc.splitTextToSize(pdfText(translateFeature(f, lang)), colW - 4);
        doc.setFillColor(...RED);
        doc.rect(x, cy - 2, 1.2, 1.2, 'F');
        doc.text(lines, x + 3.5, cy);
        cy += lines.length * 4.2;
      }
      maxY = Math.max(maxY, cy);
    });
    y = maxY + 6;
  }

  // Certificado energético
  section(t.property.energy);
  if (p.energy.status === 'calificado') {
    const rows = [
      p.energy.consumption && [t.property.energyConsumption, p.energy.consumption.letter, p.energy.consumption.value, t.property.energyUnitsC],
      p.energy.emissions && [t.property.energyEmissions, p.energy.emissions.letter, p.energy.emissions.value, t.property.energyUnitsE],
    ].filter(Boolean) as [string, string, number | null, string][];
    rows.forEach(([label, letter, value, unit], i) => {
      const x = M + i * (CW / 2);
      doc.setFillColor(...(ENERGY[letter] ?? INK));
      doc.rect(x, y - 5, 9, 9, 'F');
      font('bold', 11, [255, 255, 255]);
      text(letter, x + 4.5, y + 1.5, { align: 'center' });
      font('bold', 9, INK);
      text(label, x + 12, y - 1);
      font('normal', 8, MUTED);
      text(value !== null ? `${formatNumber(value, lang, 2)} ${unit}` : t.property.energyNotGiven, x + 12, y + 3.2);
    });
    y += 12;
  } else {
    paragraph(p.energy.status === 'en-tramite' ? t.property.energyPending : t.property.energyNotGiven, 9.5, INK);
    y += 3;
  }

  // Gastos de compra (solo venta)
  if (p.operation === 'venta' && p.purchaseCosts && !closed) {
    section(t.costs.title);
    const c = p.purchaseCosts;
    const items: [string, number][] = [
      [t.mortgage.notary, c.notary],
      [t.mortgage.registry, c.registry],
      [t.mortgage.agency, c.agency],
      [t.mortgage.taxes, c.taxes],
      [`${t.mortgage.appraisal} (${t.costs.financingGroup.toLowerCase()})`, c.appraisal],
    ];
    const total = sumCosts(c);
    const colW = CW / 2 - 4;
    font('normal', 9, INK);
    items.forEach(([l, v], i) => {
      const x = M + (i % 2) * (CW / 2);
      const yy = y + Math.floor(i / 2) * 5.5;
      text(l, x, yy);
      text(formatEuro(v, lang), x + colW, yy, { align: 'right' });
    });
    y += Math.ceil(items.length / 2) * 5.5 + 1;
    doc.setDrawColor(...INK);
    doc.line(M, y, W - M, y);
    y += 5;
    font('bold', 9.5, INK);
    text(t.costs.totalCosts, M, y);
    text(formatEuro(total, lang), M + colW, y, { align: 'right' });
    text(t.costs.total, M + CW / 2, y);
    text(formatEuro(p.price.current + total, lang), W - M - 4, y, { align: 'right' });
    y += 5;
    paragraph(t.costs.disclaimer, 7.5, MUTED, 3.6);
    y += 3;
  }

  footer();
  doc.setProperties({ title: `${title} · ${p.ref}`, subject: typeLabel(p, t), author: company.name, creator: company.name });
  return doc;
}

export async function downloadPropertySheet(p: Property, opts: SheetOptions) {
  const doc = await buildPropertySheet(p, opts);
  doc.save(`Ficha-${p.ref}-Javier-Marin-Inmobiliaria.pdf`);
}
