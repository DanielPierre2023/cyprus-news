// Keep the app-store badges' style away from the video marks, and avoid doubled play buttons.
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
edit('src/templates/chrome.mjs', [['<a class="badge" href=', '<a class="store-badge" href=']]);
edit('src/styles.css', [
  ['.badge{display:flex;align-items:center;gap:8px;', '.store-badge{display:flex;align-items:center;gap:8px;'],
  ['.badge svg{width:20px;height:20px;flex:none}\n.badge small{', '.store-badge svg{width:20px;height:20px;flex:none}\n.store-badge small{'],
  ['.video-hit .play{pointer-events:auto}', '.video-hit .play{pointer-events:auto}\n/* the cut-out photo already carries a large play button */\n.video-hit.baked .play{opacity:0}'],
]);
edit('src/templates/blocks.mjs', [
  ["const play = s.video ? `<button type=\"button\" class=\"video-hit ${s.video}\"", "const photo = imageOf(s);\n  const baked = s.video === 'center' && photo?.wSize && photo.wSize[0] !== 956 ? ' baked' : '';\n  const play = s.video ? `<button type=\"button\" class=\"video-hit ${s.video}${baked}\""],
  ['picture, banner, avatar, storyByTitle,', 'picture, banner, avatar, imageOf, storyByTitle,'],
]);
console.log('edited');
