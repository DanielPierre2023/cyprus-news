// Edit of the site sources after the third comparison.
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
  ['<header><p class="kicker">${kicker}</p><h2>${title}</h2><p>${teaser}</p></header>', '<header><div class="kicker">${kicker}</div><h2>${title}</h2><p>${teaser}</p></header>'],
  ['<aside class="ad-box" aria-label="Anzeige"><span class="sr-only">ANZEIGE</span></aside>', '<aside class="ad-box" aria-label="Anzeige"><div class="ad-fill"><span class="sr-only">ANZEIGE</span></div></aside>'],
]);
edit('src/templates/chrome.mjs', [
  ["(p === '#privacy' ? `<button type=\"button\" data-modal=\"settings\">${esc(l)}</button>` :", "(p === '#privacy' ? ` <button type=\"button\" data-modal=\"settings\">${esc(l)}</button> ` :"],
]);
edit('src/data/stories.mjs', [
  ["export const frontTicker = [", "stories.get('Video zeigt US-Angriff auf Handelsschiff im Golf von Oman').bio = 'Lena Lackermeier';\nstories.get('Die besten Schnäppchen zum Wochenende: Unsere 33 Highlights').bio += ' Sonja Sporrer +1';\nstories.get('An der Kinderlosigkeit ist Deutschland selbst schuld').kicker = 'Ohne Kinder: Liegt nicht an Spermienkrise';\n\nexport const frontTicker = ["],
]);
edit('src/styles.css', [
  ['.ad-narrow{display:none}', '.ad-narrow{display:none}\n.ad-fill{width:300px;height:250px}'],
  ['.story>article>.video-hit{grid-area:1/1;position:relative;left:auto;top:auto;right:auto;bottom:auto}\n.story>article>.video-hit.badge{align-self:end;justify-self:end;margin-right:calc(-1 * var(--pad))}\n.story>article>.video-hit.center{align-self:center;justify-self:center}', '.story>article>.video-hit{grid-area:1/1;margin:0 calc(-1 * var(--pad))}'],
  [`.video-hit{position:absolute;border-radius:50%;z-index:2;display:grid;place-items:center}
.video-hit .play{position:static}
.video-hit.center{width:64px;height:64px;left:calc(50% - 32px);top:calc(50% - 32px)}
.video-hit.badge{width:36px;height:35px;place-items:end;padding:0 8px 7px 0}`, `/* the button spans the picture; only the round mark takes the click */
.video-hit{position:relative;z-index:2;display:block;pointer-events:none;align-self:stretch;justify-self:stretch}
.video-hit .play{pointer-events:auto}
.article .media>.video-hit{position:absolute;inset:0}`],
  ['.slide>.video-hit{grid-area:1/1;position:relative;left:auto;top:auto}\n.slide>.video-hit.badge{align-self:end;justify-self:end}\n.slide>.video-hit.center{align-self:center;justify-self:center}', '.slide>.video-hit{grid-area:1/1}'],
  ['  .slide .kicker{line-height:23px}', '  .slide .kicker{line-height:23px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'],
  ['  .carousel{padding-bottom:11px}\n', ''],
  ['  .story{padding:0 20px 16px}\n  .story .media{margin:0 -20px}\n  .teaser{display:none}', '  .story{padding:0 20px 16px;--pad:20px}\n  .story .media{margin:0 -20px}\n  .teaser{display:none}'],
  ['@media (min-width:600px) and (max-width:999px){\n', '@media (min-width:600px) and (max-width:999px){\n  .story .kicker{line-height:27px}\n'],
]);
console.log('edited');
