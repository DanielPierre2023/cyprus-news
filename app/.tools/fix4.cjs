// Edit of the site sources after the fourth comparison.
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

edit('src/templates/pages.mjs', [
  ['<div class="ad-narrow" aria-hidden="true"></div>', '<aside class="ad-narrow" aria-label="Anzeige"><div class="ad-col"></div></aside>'],
]);
edit('src/styles.css', [
  ['.ad-fill{width:300px;height:250px}', '.ad-fill{width:300px;max-width:300px;height:250px;margin:0 auto}'],
  ['.carousel{padding-bottom:20px}', '.carousel{display:flow-root;padding-bottom:0}\n.carousel>.controls{margin-bottom:20px}'],
  ['  .slide .kicker{line-height:23px;', '  .track .slide .kicker{line-height:23px;'],
  ['  .ad-narrow{display:block;width:320px;max-width:100%;height:1px;margin:-1px auto 0}\n', '  .ad-narrow{display:block;height:1px;margin-top:-1px}\n  .ad-col{width:320px;max-width:320px;height:1px}\n'],
]);
console.log('edited');
