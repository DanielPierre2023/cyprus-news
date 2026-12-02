// Builds the whole site as static files into dist/.
import { rm, mkdir, writeFile, copyFile, readdir, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as data from './src/data/stories.mjs';
import { menu, moreMenu, footerColumns, legal, partners } from './src/data/menu.mjs';
import { context, articlePath, placeholders, logo } from './src/templates/base.mjs';
import { page } from './src/templates/chrome.mjs';
import * as P from './src/templates/pages.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, 'dist');
const src = path.join(here, 'src');

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const written = new Set();
const external = new Set();
async function emit(route, render, title, cls) {
  const file = route.endsWith('.html') ? route : path.posix.join(route, 'index.html');
  if (written.has(file)) return;
  written.add(file);
  const ctx = context(route);
  const html = page(ctx, { title, body: render(ctx), cls });
  for (const m of html.matchAll(/extern\/([a-z0-9-]+)\//g)) external.add(m[1]);
  await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
  await writeFile(path.join(dist, file), html);
}

await emit('', P.home, 'FOCUS online - Aktuelle Nachrichten', 'home');
await emit('politik', P.politik, 'Politik News - Aktuelles aus dem In- und Ausland', 'section');

// every rubric reachable from the menus
const rubrics = new Map();
const walk = (items, trail = []) => items.forEach(([label, p, kids]) => {
  if (!p.startsWith('x:') && !p.startsWith('rechner/') && p) {
    const name = label.replace(/^Übersicht /, '');
    if (!rubrics.has(p)) rubrics.set(p, [...trail.filter(([, tp]) => tp !== p), [name, p]]);
    if (kids) walk(kids, rubrics.get(p));
  } else if (kids) walk(kids, trail);
});
walk(menu);
walk(moreMenu);
for (const [p, name] of [['kaufberatung', 'Kaufberatung'], ['deals', 'Deals'], ['finanzen/boersenbriefe', 'Börsenbriefe'], ['newsletters', 'Newsletter'], ['adv', 'Advertorials'], ['business', 'FOCUS Business'], ['panorama/lotto', 'Lotto']]) if (!rubrics.has(p)) rubrics.set(p, [[name, p]]);
const all = [...data.stories.values()];
for (const s of all) {
  const parts = s.cat.split('/');
  parts.forEach((_, i) => {
    const p = parts.slice(0, i + 1).join('/');
    if (!rubrics.has(p)) rubrics.set(p, [[p.split('/').at(-1).replace(/^./, (c) => c.toUpperCase()), p]]);
  });
}
const fallback = { perspektiven: 'politik', reisen: 'panorama', wetter: 'panorama', familie: 'gesundheit', digital: 'wissen', experts: 'finanzen', weinwelt: 'kultur', adv: 'deals', business: 'finanzen', kaufberatung: 'deals', newsletters: 'politik' };
const under = (p) => all.filter((s) => s.cat === p || s.cat.startsWith(`${p}/`));
for (const [p, trail] of rubrics) {
  let pool = p === 'focusplus' ? all.filter((s) => s.plus) : under(p);
  const parts = p.split('/');
  while (!pool.length && parts.length > 1) { parts.pop(); pool = under(parts.join('/')); }
  if (!pool.length) pool = under(fallback[parts[0]] || 'politik');
  await emit(p, (ctx) => P.section(ctx, { path: p, trail, pool }), `${trail.at(-1)[0]} - FOCUS online`, 'section');
}

for (const s of all) {
  const top = s.cat.split('/')[0];
  const related = under(top).filter((o) => o !== s).slice(0, 6);
  await emit(articlePath(s), (ctx) => P.article(ctx, s, related), `${s.title} - FOCUS online`, 'article-page');
}

const news = [...data.allNews, ...data.politikNews, ...all.filter((s) => !s.ad).map((s) => [s.date === '28.11.26' ? 'Heute' : s.date.replace('.26', '.2026'), s.time, s.title])];
await emit('schlagzeilen', (ctx) => P.newsList(ctx, news.filter((n, i) => news.findIndex((m) => m[2] === n[2]) === i)), 'Alle Meldungen - FOCUS online', 'section');
for (const key of Object.keys(P.tools)) await emit(`rechner/${key}`, (ctx) => P.tool(ctx, key), `${P.tools[key][0]} - FOCUS online`, 'section');
await emit('static/sport-aktuell', P.liveScores, 'Sport aktuell - FOCUS online', 'section');
await emit('spiele/sudoku', P.sudoku, 'Sudoku - FOCUS online', 'section');
for (const [key, title] of [['impressum', 'Impressum'], ['agb', 'AGB'], ['datenschutz', 'Datenschutzhinweis'], ['transparenz', 'Transparenzberichte'], ['kontakt', 'Kontakt'], ['redaktion', 'Redaktion']]) await emit(`info/${key}`, (ctx) => P.info(ctx, key, title), `${title} - FOCUS online`, 'section');

// demo pages for partner services
const names = new Map();
const remember = (items) => items.forEach(([l, p, kids]) => { if (p?.startsWith('x:')) names.set(p.slice(2), l); if (kids) remember(kids); });
remember(menu); remember(moreMenu); remember(legal); footerColumns.forEach(([, i]) => remember(i));
partners.forEach((p) => names.set(p.toLowerCase().replace(/[^a-z0-9]+/g, '-'), p));
for (const slug of [...external]) {
  const name = names.get(slug) || slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ').replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü');
  await emit(`extern/${slug}`, (ctx) => P.partner(ctx, name, slug), `${name} - Demo`, 'section');
}

// static files
await cp(path.join(src, 'img'), path.join(dist, 'img'), { recursive: true });
for (const [key, svg] of placeholders) await writeFile(path.join(dist, 'img', `ph-${key}.svg`), svg);
await mkdir(path.join(dist, 'fonts'), { recursive: true });
for (const [family, weights] of [['inter-tight', [400, 600, 700, 900]], ['inter', [400, 700]], ['tinos', [700]]]) {
  const dir = path.join(here, 'node_modules', '@fontsource', family, 'files');
  const files = await readdir(dir);
  for (const w of weights) for (const set of ['latin', 'latin-ext']) {
    const f = `${family}-${set}-${w}-normal.woff2`;
    if (files.includes(f)) await copyFile(path.join(dir, f), path.join(dist, 'fonts', f));
  }
}
await copyFile(path.join(src, 'styles.css'), path.join(dist, 'styles.css'));
await copyFile(path.join(src, 'app.js'), path.join(dist, 'app.js'));
await writeFile(path.join(dist, 'favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#ee001c"/><text x="16" y="24" text-anchor="middle" font-family="Times New Roman, serif" font-weight="700" font-size="24" fill="#fff">F</text></svg>');
console.log(`Built ${written.size} pages into dist/`);
