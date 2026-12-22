import fs from 'node:fs';
import path from 'node:path';

const imagesDir = path.resolve('mdc-html', 'images');
const outFile = path.join(imagesDir, 'gallery-manifest.json');

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|avif)$/i;
const GALLERY_NAME_RE = /^(.+?)-gallery-(.+)\.[^.]+$/i;

const STYLE_LABELS = {
  'art-deco': { en: 'Art Deco', ar: 'آرت ديكو' },
  modern: { en: 'Modern Style', ar: 'النمط العصري' },
  classic: { en: 'Classic Style', ar: 'النمط الكلاسيكي' }
};

function detectStyle(rest) {
  const clean = rest.toLowerCase().replace(/\d+$/, '').replace(/[-_]+$/, '');
  if (clean.includes('art-deco') || clean.includes('artdeco')) return 'art-deco';
  if (clean.includes('modern')) return 'modern';
  if (clean.includes('classic')) return 'classic';
  return clean || 'other';
}

function toTitle(slug) {
  return String(slug || '')
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const files = fs.readdirSync(imagesDir).sort((a, b) => a.localeCompare(b));
const items = [];

for (const file of files) {
  if (!IMAGE_EXT_RE.test(file)) continue;
  const match = file.match(GALLERY_NAME_RE);
  if (!match) continue;

  const room = match[1].toLowerCase();
  const rest = match[2];
  const style = detectStyle(rest);
  const styleInfo = STYLE_LABELS[style] || { en: toTitle(style), ar: toTitle(style) };

  items.push({
    file,
    room,
    style,
    styleEn: styleInfo.en,
    styleAr: styleInfo.ar,
    title: toTitle(rest.replace(/(\d+)$/, ' $1'))
  });
}

const manifest = {
  generatedAt: new Date().toISOString(),
  items
};

fs.writeFileSync(outFile, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`Generated ${outFile} with ${items.length} gallery image(s).`);
