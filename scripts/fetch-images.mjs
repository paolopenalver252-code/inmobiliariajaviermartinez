/**
 * Descarga las fotografías originales de cada inmueble (servidor de fotos de la
 * web actual de Javier Marín Inmobiliaria) y genera versiones optimizadas WebP
 * organizadas por referencia: public/images/inmuebles/<ref>/<nn>-lg.webp | -sm.webp
 *
 * Uso: npm run images
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const manifest = JSON.parse(await fs.readFile(path.join(root, 'scripts/image-manifest.json'), 'utf8'));
const outRoot = path.join(root, 'public/images/inmuebles');
const BASE = 'https://www.inmoserver.com/fotos/0968';

async function download(file) {
  // Preferimos la versión sin marca de agua y recurrimos a la publicada si no existe.
  for (const variant of ['nwm', 'wm']) {
    const res = await fetch(`${BASE}/${variant}/${file}`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
  }
  throw new Error(`No se pudo descargar ${file}`);
}

const summary = {};
for (const [ref, files] of Object.entries(manifest)) {
  const dir = path.join(outRoot, ref);
  await fs.mkdir(dir, { recursive: true });
  const meta = [];
  let i = 0;
  for (const file of files) {
    i++;
    const nn = String(i).padStart(2, '0');
    const lg = path.join(dir, `${nn}-lg.webp`);
    const sm = path.join(dir, `${nn}-sm.webp`);
    try {
      await fs.access(lg);
      await fs.access(sm);
      const m = await sharp(lg).metadata();
      meta.push({ w: m.width, h: m.height });
      continue;
    } catch {}
    const buf = await download(file);
    const img = sharp(buf).rotate();
    const info = await img.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 74 }).toFile(lg);
    await img.clone().resize({ width: 760, height: 760, fit: 'inside', withoutEnlargement: true }).webp({ quality: 70 }).toFile(sm);
    meta.push({ w: info.width, h: info.height });
    process.stdout.write('.');
  }
  summary[ref] = meta;
  console.log(`\n${ref}: ${files.length} fotos`);
}
await fs.writeFile(path.join(root, 'src/data/image-sizes.json'), JSON.stringify(summary));
console.log('Listo');
