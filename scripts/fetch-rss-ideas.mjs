/**
 * Подтягивает заголовки и ссылки из публичных RSS (тематика: общество / Россия).
 * Результат — ориентир для редакторов; тексты статей на сайте — отдельные редакционные материалы.
 *
 *   node scripts/fetch-rss-ideas.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'data', 'rss-latest.json');

/** Несколько лент на выбор: часть сайтов отдаёт 401/403 без «нормального» User-Agent или из дата-центров. */
const FEEDS = [
  'https://www.interfax.ru/rss.asp',
  'https://lenta.ru/rss/news/russia/society',
  'https://www.vedomosti.ru/rss/rubric/society',
];

function parseRss(xml) {
  const items = [];
  const re = /<item[^>]*>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(xml))) {
    const block = m[1];
    const title = block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/i)?.[1]?.trim()
      ?? block.match(/<title>([^<]*)<\/title>/i)?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim();
    const link = block.match(/<link>([^<]*)<\/link>/i)?.[1]?.trim();
    if (title && link) items.push({ title, link });
  }
  return items;
}

async function main() {
  const all = [];
  for (const url of FEEDS) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'SotsialAtlasRSS/1.0 (+https://sotsialatlas.vercel.app/)' },
      });
      if (!res.ok) {
        console.warn('RSS skip', url, res.status);
        continue;
      }
      const xml = await res.text();
      all.push(...parseRss(xml).slice(0, 15).map((x) => ({ ...x, feed: url })));
    } catch (e) {
      console.warn('RSS fail', url, e.message);
    }
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({ fetchedAt: new Date().toISOString(), items: all }, null, 2), 'utf8');
  console.log('Wrote', path.relative(root, out), 'items:', all.length);
}

main();
