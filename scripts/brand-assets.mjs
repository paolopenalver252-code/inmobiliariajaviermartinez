// Genera las variantes del logotipo original (claro para fondos oscuros) y optimiza las fotos de Javier.
import sharp from 'sharp';
import fs from 'node:fs/promises';
const [src, out] = process.argv.slice(2);
await fs.mkdir(out, { recursive: true });
// Logo original (texto oscuro) a 2x con suavizado
await sharp(`${src}/logo.png`).resize({ width: 300, kernel: 'lanczos3' }).png().toFile(`${out}/logo.png`);
// Variante clara: los píxeles grises/negros (texto) pasan a blanco; el rojo se conserva.
const { data, info } = await sharp(`${src}/logo.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const isRed = r > 120 && r - Math.max(g, b) > 60;
  if (!isRed && max - min < 40 && max < 200) { data[i] = data[i + 1] = data[i + 2] = 255; }
}
await sharp(data, { raw: info }).resize({ width: 300, kernel: 'lanczos3' }).png().toFile(`${out}/logo-claro.png`);
// Isotipo (círculo rojo con JM) recortado del logo original
await sharp(`${src}/logo.png`).extract({ left: 46, top: 0, width: 58, height: 58 }).resize(128).png().toFile(`${out}/isotipo.png`);
await sharp(`${src}/logo-cubo.png`).png().toFile(`${out}/logo-cubo.png`);
for (const n of ['marin1', 'marin2', 'marin3']) {
  await sharp(`${src}/${n}.jpg`).webp({ quality: 82 }).toFile(`${out}/javier-${n.slice(-1)}.webp`);
}
await sharp(`${src}/slider1.webp`).webp({ quality: 80 }).toFile(`${out}/javier-banner.webp`);
console.log('ok');
