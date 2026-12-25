import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.SITE_ROOT || path.resolve(__dirname, '..', 'build');
const GUIDES_DIR = path.join(ROOT, 'guides');

const SECTIONS = [
  { name: 'Chiron', test: (s) => s.startsWith('chiron-') },
  { name: 'North and South Node', test: (s) => s.includes('north-node') || s.includes('south-node') },
  { name: 'Lilith', test: (s) => s.startsWith('lilith-') },
  { name: 'Stellium', test: (s) => s.includes('stellium') },
  {
    name: 'Rising signs and the Moon',
    test: (s) =>
      !s.includes('-house') &&
      (s.endsWith('-rising') || s.includes('rising-sign') || s === 'moon-sign' || s === 'sun-moon-rising' || s === 'sun-and-moon-sign-calculator'),
  },
  { name: 'Houses and planetary placements', test: (s) => s.includes('house') },
  {
    name: 'Birth chart and aspects',
    test: (s) =>
      s === 'astrology-aspects' ||
      s.startsWith('birth-chart-') ||
      s === 'find-my-birth-chart' ||
      s === 'free-birth-chart-calculator' ||
      s === 'star-chart-calculator' ||
      s === 'synastry-chart-calculator',
  },
  { name: 'More guides', test: () => true },
];

const decodeEntities = (str) =>
  str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&nbsp;/g, ' ');

const escHtml = (str) =>
  str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const slugToTitle = (slug) =>
  slug
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');

function cleanText(raw) {
  return decodeEntities(
    raw
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/?(span|em|strong|small|b|i|code)[^>]*>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .replace(/:(?=[A-Za-z])/g, ': ')
    .trim();
}

function extractLabel(html, slug) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) {
    let t = cleanText(titleMatch[1]).replace(/\s*[|–—-]\s*Horoscope\s*Tools?\s*$/i, '').trim();
    if (t && t.toLowerCase() !== 'horoscopetools') return t;
  }
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1Match) {
    const h = cleanText(h1Match[1]);
    if (h) return h;
  }
  return slugToTitle(slug);
}

if (!fs.existsSync(GUIDES_DIR)) {
  console.error(`❌ guides directory not found: ${GUIDES_DIR}`);
  process.exit(1);
}

const slugs = fs
  .readdirSync(GUIDES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(GUIDES_DIR, d.name, 'index.html')))
  .map((d) => d.name)
  .sort();

const buckets = new Map(SECTIONS.map((s) => [s.name, []]));
const longLabels = [];

for (const slug of slugs) {
  const html = fs.readFileSync(path.join(GUIDES_DIR, slug, 'index.html'), 'utf8');
  const label = extractLabel(html, slug);
  if (label.length > 85) longLabels.push(`${slug} (${label.length}): ${label}`);
  const sec = SECTIONS.find((s) => s.test(slug));
  buckets.get(sec.name).push({ slug, label });
}

for (const items of buckets.values()) {
  items.sort((a, b) => a.label.localeCompare(b.label, 'en'));
}

const sectionsHtml = SECTIONS.map(({ name }) => {
  const items = buckets.get(name);
  if (!items.length) return '';
  const lis = items
    .map(({ slug, label }) => `<li><a href="/guides/${slug}/">${escHtml(label)}</a></li>`)
    .join('');
  return `<section><h2>${escHtml(name)}</h2><ul>${lis}</ul></section>`;
}).join('');

const outHtml =
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
  `<title>Astrology Guides | HoroscopeTools</title>` +
  `<meta name="description" content="Browse practical astrology and birth chart guides by topic.">` +
  `<link rel="canonical" href="https://horoscopetools.com/guides/">` +
  `<style>body{margin:0;background:#0c0d18;color:#f6f3ff;font:17px/1.7 system-ui,sans-serif}main,footer{max-width:900px;margin:auto;padding:24px}h1,h2{font-family:Georgia,serif;line-height:1.2}h1{font-size:clamp(2.2rem,7vw,3.6rem)}h2{margin-top:1.8em}a{color:#f0c86a}li{margin:.35rem 0}footer{border-top:1px solid #ffffff33}</style>` +
  `<script async src="https://www.googletagmanager.com/gtag/js?id=G-NM5CK35NXE"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","G-NM5CK35NXE");</script></head><body><main><a href="/">HoroscopeTools</a><h1>Astrology Guides</h1>` +
  `<p>Explore birth chart placements, calculation questions and practical checklists.</p><p>For a written reading of your natal chart, <a href="/report/">join the $19 early-reader list</a>.</p><p><a href="https://payhip.com/b/e7Da4">Get the full report — $19</a></p><p><a href="https://payhip.com/b/2qQV1">Get the Birth Chart Worksheet — $9</a></p>` +
  `${sectionsHtml}</main>` +
  `<footer><nav aria-label="Site information"><a href="/report/?src=guides">Birth chart report launch list</a> · <a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/terms/">Terms</a> · <a href="/disclaimer/">Disclaimer</a> · <a href="/refund-policy/">Refund policy</a> · <a href="/contact/">Contact</a></nav></footer>` +
  `</body></html>\n`;

fs.writeFileSync(path.join(GUIDES_DIR, 'index.html'), outHtml, 'utf8');
console.log(`✅ guides 目录已生成：${slugs.length} 条指南 -> ${path.join(GUIDES_DIR, 'index.html')}`);
if (longLabels.length) {
  console.log(`ℹ 超过 85 字符的标题 (${longLabels.length}):\n  - ` + longLabels.join('\n  - '));
}
