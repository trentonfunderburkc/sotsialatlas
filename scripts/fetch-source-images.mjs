/**
 * Скачивает обложки из source_image_url или с страницы source_url (og:image / twitter:image).
 * SVG (как у СФР) растрирует через sharp. Результат: src/assets/news/<image> (WebP 1200×630).
 *
 *   npm run images:source
 */
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const newsDir = path.join(root, 'src', 'content', 'news');
const outDir = path.join(root, 'src', 'assets', 'news');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

function parseFrontmatter(content) {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const block = m[1];
  const pick = (key) => {
    const line = block.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'));
    if (!line) return '';
    let v = line[1].trim();
    if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) {
      v = v.slice(1, -1);
    }
    return v.trim();
  };
  return {
    image: pick('image'),
    source_url: pick('source_url'),
    source_image_url: pick('source_image_url'),
  };
}

function extractMetaImages(html) {
  const out = [];
  const patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/gi,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/gi,
  ];
  for (const re of patterns) {
    let x;
    re.lastIndex = 0;
    while ((x = re.exec(html))) {
      if (x[1]) out.push(x[1].trim());
    }
  }
  return [...new Set(out)];
}

function absolutize(base, url) {
  try {
    return new URL(url.trim(), base).href;
  } catch {
    return null;
  }
}

async function fetchText(url, referer) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': UA,
      Accept: 'text/html,application/xhtml+xml',
      ...(referer ? { Referer: referer } : {}),
    },
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function fetchBuffer(url, referer) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': UA,
      Accept: 'image/*,*/*',
      ...(referer ? { Referer: referer } : {}),
    },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`Image HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function resolveImageUrl(fm) {
  if (fm.source_image_url) return fm.source_image_url;
  if (!fm.source_url) return null;
  const html = await fetchText(fm.source_url, fm.source_url);
  const raw = extractMetaImages(html);
  for (const u of raw) {
    const abs = absolutize(fm.source_url, u);
    if (abs) return abs;
  }
  return null;
}

async function toCoverWebp(buf) {
  const meta = await sharp(buf).metadata();
  const isSvg = meta.format === 'svg' || meta.format === 'svgz';
  let pipeline = sharp(buf, isSvg ? { density: 300 } : {});
  if (isSvg) {
    pipeline = pipeline.resize(1600, 1600, { fit: 'inside', withoutEnlargement: true });
  }
  return pipeline
    .resize(1200, 630, { fit: 'cover', position: 'attention' })
    .webp({ quality: 86 })
    .toBuffer();
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(newsDir).filter((f) => f.endsWith('.md')).sort();
  let ok = 0;
  let fail = 0;

  for (const file of files) {
    const content = fs.readFileSync(path.join(newsDir, file), 'utf8');
    const fm = parseFrontmatter(content);
    if (!fm?.image) {
      console.warn('Skip (no image):', file);
      continue;
    }
    const dest = path.join(outDir, fm.image);
    try {
      const imgUrl = await resolveImageUrl(fm);
      if (!imgUrl) throw new Error('Нет source_image_url и не найден og:image');
      const referer = new URL(fm.source_url || imgUrl).origin + '/';
      const raw = await fetchBuffer(imgUrl, referer);
      const webp = await toCoverWebp(raw);
      fs.writeFileSync(dest, webp);
      console.log('OK', fm.image, '←', imgUrl.slice(0, 72) + (imgUrl.length > 72 ? '…' : ''));
      ok++;
      await new Promise((r) => setTimeout(r, 400));
    } catch (e) {
      console.error('FAIL', fm.image, e.message || e);
      fail++;
    }
  }

  console.log(`\nГотово: ${ok} файлов, ошибок: ${fail}`);
  if (fail) process.exitCode = 1;
}

main();
