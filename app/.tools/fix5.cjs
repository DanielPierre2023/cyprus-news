// Edit of the site sources: advert columns and slide widths.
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
edit('src/styles.css', [
  ['.track .slide{flex:0 0 calc((100% - 16px) / 2);scroll-snap-align:start;min-width:0}', '.track .slide{flex:0 0 calc((100% - 16px) / 2);max-width:454px;scroll-snap-align:start;min-width:0}'],
  ['  .ad-row{display:none}', '  .ad-row{display:block;width:auto;height:0;padding:0}\n  .ad-box{display:none}\n  aside.ad-box{display:block;width:auto;height:1px;margin:-1px 0 0}\n  .ad-fill{width:320px;max-width:320px;height:1px;margin:0}'],
  ['@media (min-width:600px) and (max-width:999px){\n', '@media (min-width:600px) and (max-width:999px){\n  .track .slide{max-width:348.5px}\n'],
]);
console.log('edited');
