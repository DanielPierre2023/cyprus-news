// Edit of the site sources after the second comparison.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const edit = (f, pairs) => {
  const p = path.join(root, f);
  let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  for (const [a, b] of pairs) {
    if (!s.includes(a)) throw new Error(`${f}: missing ${a.slice(0, 70)}`);
    s = s.split(a).join(b);
  }
  fs.writeFileSync(p, s);
};

edit('src/templates/blocks.mjs', [
  // time and headline form one run of text, as in the original
  ['<a href="${linkFor(ctx, title)}"><time>${t}</time><h3>${esc(title)}</h3></a>', '<a href="${linkFor(ctx, title)}"><h3><time>${t}</time>${esc(title)}</h3></a>'],
  ["return `<div class=\"meta${au ? ' with-authors' : ''}\">${au}", "const bio = s.bio ? `<span class=\"sr-only\">${esc(s.bio)}</span>` : '';\n  return `<div class=\"meta${au ? ' with-authors' : ''}\">${au}${bio}"],
  [`function media(ctx, s, opts) {
  const drawn = !imageOf(s);
  const play = s.video ? \`<span class="play \${s.video}">\${icon('play')}</span>\` : '';
  const ad = s.ad && drawn ? '<span class="ad-label">ANZEIGE</span>' : '';
  const button = s.video ? \`<button type="button" class="video-hit \${s.video}" data-video aria-label="Video abspielen"></button>\` : '';
  return \`<div class="media"><a href="\${ctx.story(s)}" tabindex="-1" aria-hidden="true">\${picture(ctx, s, opts)}</a>\${play}\${ad}\${button}</div>\`;
}`, `function media(ctx, s, opts) {
  const ad = s.ad ? '<span class="ad-label">ANZEIGE</span>' : '';
  // the play mark lies on top of the picture, beside it in the article
  const play = s.video ? \`<button type="button" class="video-hit \${s.video}" data-video aria-label="Video abspielen"><span class="play \${s.video}">\${icon('play')}</span></button>\` : '';
  return \`<div class="media"><a href="\${ctx.story(s)}" tabindex="-1" aria-hidden="true">\${picture(ctx, s, opts)}</a>\${ad}</div>\${play}\`;
}`],
  ["import { esc, icon, plusMark, picture, banner, avatar, imageOf, storyByTitle, articlePath } from './base.mjs';", "import { esc, icon, plusMark, picture, banner, avatar, storyByTitle, articlePath } from './base.mjs';"],
  ['const slide = (ctx, s, tag = \'h3\') => `<article class="slide">', 'export const adRow = () => `<div class="ad-row"><div class="ad-box" role="region" aria-label="Anzeige"><span class="sr-only">ANZEIGE</span></div><aside class="ad-box" aria-label="Anzeige"><span class="sr-only">ANZEIGE</span></aside><div class="ad-box" role="region" aria-label="Anzeige"><span class="sr-only">ANZEIGE</span></div></div>`;\n\nconst slide = (ctx, s, tag = \'h3\') => `<article class="slide">'],
]);

edit('src/templates/pages.mjs', [
  ['import { scoreStrip, ticker, card, slot,', 'import { adRow, scoreStrip, ticker, card, slot,'],
  [`\${group(card(ctx, lead0, { eager: true }) + cards(ctx, leadRest))}
<aside class="ad-gap" aria-label="Anzeige"></aside>
\${group(cards(ctx, data.second.slice(0, 2)))}`, `\${group(card(ctx, lead0, { eager: true }) + cards(ctx, leadRest) + adRow())}
\${group(\`\${cards(ctx, data.second.slice(0, 2))}<div class="ad-narrow" aria-hidden="true"></div>\`)}`],
  ["const picture_ = null;", "const picture_ = null;"].map ? ['export function home(ctx) {', 'export function home(ctx) {'] : [],
]);

edit('src/data/stories.mjs', [
  ["  ['Heute', '13:45', 'Sarah Kuttner zeigt Haarausfall – nach zwei Wochen Chemo'],\n  ['Heute', '11:45',", "  ['Heute', '11:45',"],
  ["export const frontTicker = [", `stories.get('Was haben wir Deutschen bloß den Palästinensern getan?').bio = 'Jan Fleischhauer ist wegen einer Äußerung ins Visier der Ermittler geraten.';
stories.get('Die besten Schnäppchen zum Wochenende: Unsere 33 Highlights').bio = 'Martin Ratkovic ist Senior Editor mit Schwerpunkt Verbraucher und Finanzen bei FOCUS online.';

export const frontTicker = [`],
]);

edit('src/templates/chrome.mjs', [
  ["<ul class=\"foot-legal\">${legal.map((i) => `<li>${link(i)}</li>`).join('')}</ul>", "<div class=\"foot-legal\">${legal.map(link).join('')}</div>"],
  ["<ul>${partners.map((p) => `<li><a href=\"${ctx.url(`x:${p.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)}\">${p}</a></li>`).join('')}</ul></div>", "<div class=\"foot-links\">${partners.map((p) => `<a href=\"${ctx.url(`x:${p.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)}\">${p}</a>`).join('')}</div></div>"],
]);

edit('src/styles.css', [
  ['.match{flex:0 0 150px;height:73px;background:#fff;box-shadow:var(--shadow-small);padding:7px 8px 4px;', '.match{flex:0 0 150px;height:73px;background:#fff;box-shadow:var(--shadow-small);padding:7px 10px 4px;'],
  ['.ad-gap{display:block;height:42px}', `.ad-row{display:flex;justify-content:space-between;height:42px;padding:0 8px 0 3px;margin-left:0;position:relative;pointer-events:none}
.ad-box{display:block;width:300px;height:250px;flex:none;margin-top:8px}
.ad-row{width:949px}
.ad-narrow{display:none}`],
  ['.teaser{font-size:14px;line-height:22px;margin-top:8px;letter-spacing:-.1px}', '.teaser{font-size:14px;line-height:22px;margin-top:8px}\n.story>article{display:grid;grid-template-columns:minmax(0,1fr)}\n.story>article>.media{grid-area:1/1}\n.story>article>.video-hit{grid-area:1/1;position:relative;left:auto;top:auto;right:auto;bottom:auto}\n.story>article>.video-hit.badge{align-self:end;justify-self:end;margin-right:calc(-1 * var(--pad))}\n.story>article>.video-hit.center{align-self:center;justify-self:center}'],
  [`.video-hit{position:absolute;border-radius:50%;z-index:2}
.video-hit.center{width:64px;height:64px;left:calc(50% - 32px);top:calc(50% - 32px)}
.video-hit.badge{width:36px;height:36px;right:0;bottom:0}`, `.video-hit{position:absolute;border-radius:50%;z-index:2;display:grid;place-items:center}
.video-hit .play{position:static}
.video-hit.center{width:64px;height:64px;left:calc(50% - 32px);top:calc(50% - 32px)}
.video-hit.badge{width:36px;height:35px;place-items:end;padding:0 8px 7px 0}
.slide{position:relative}
.slide>.video-hit.badge{right:0;top:calc((100% - 74px) - 35px)}
.slide>.video-hit.center{top:60px}`],
  ['.ticker time{font-weight:700;color:var(--red);margin-right:4px;float:left;line-height:22px}', '.ticker time{font-weight:700;color:var(--red);margin-right:4px}'],
  ['.grid2 .story>article{display:flex;flex-direction:column;flex:1}', '.grid2 .story>article{flex:1;grid-template-rows:auto auto 1fr}'],
  ['.grid2 .meta{margin-top:auto}', '.grid2 .meta{align-self:end}'],
  ['.foot-legal{display:flex;flex-wrap:wrap;gap:8px;', '.foot-legal{'],
  ['.foot-partners ul{display:flex;flex-wrap:wrap;gap:9px;color:var(--blue);margin-top:3px}', '.foot-legal>*{margin-right:8px;font:inherit}\n.foot-links{color:var(--blue);margin-top:3px}\n.foot-links a{margin-right:9px}\n.foot-legal>*:hover,.foot-links a:hover{text-decoration:underline}'],
  ['  .ad-gap{display:none}', '  .ad-row{display:none}'],
  ['  .ticker li a{display:flex;gap:8px;white-space:nowrap}\n  .ticker h3{line-height:20px}\n  .ticker time{line-height:20px;margin:0}', '  .ticker li a{display:block;white-space:nowrap}\n  .ticker h3{line-height:20px}\n  .ticker time{margin-right:8px}'],
  ['  .ticker li a{display:block;white-space:normal;width:244px}\n  .ticker time{float:left;margin-right:4px;line-height:22px}', '  .ticker li a{white-space:normal;width:244px}\n  .ticker time{margin-right:4px}'],
  ['  .track .slide{flex-basis:100%}\n  .slide .media img{aspect-ratio:350/197}\n', '  .slide .kicker{line-height:23px}\n  .slide .ad-label{font-size:11px}\n  .carousel{padding-bottom:11px}\n  .ad-narrow{display:block;width:320px;max-width:100%;height:1px;margin:-1px auto 0}\n'],
]);
console.log('edited');
