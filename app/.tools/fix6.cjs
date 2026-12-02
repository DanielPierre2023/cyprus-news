// Undo the changes that shifted the tablet and phone layouts.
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
  ['<aside class="ad-narrow" aria-label="Anzeige"><div class="ad-col"></div></aside>', '<div class="ad-narrow" aria-hidden="true"></div>'],
]);
edit('src/styles.css', [
  ['  .ad-row{display:block;width:auto;height:0;padding:0}\n  .ad-box{display:none}\n  aside.ad-box{display:block;width:auto;height:1px;margin:-1px 0 0}\n  .ad-fill{width:320px;max-width:320px;height:1px;margin:0}', '  .ad-row{display:none}'],
  ['  .track .slide{max-width:348.5px}\n', ''],
  ['  .ad-narrow{display:block;height:1px;margin-top:-1px}\n  .ad-col{width:320px;max-width:320px;height:1px}\n', '  .ad-narrow{display:block;width:320px;max-width:100%;height:1px;margin:-1px auto 0 0}\n'],
]);
console.log('edited');
