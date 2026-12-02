// One-time step: cut the photos a visitor sees out of the follow-up screenshots
// (permission confirmed by the person) into src/img, and note which headline
// each one belongs to.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const here = __dirname;
const out = path.resolve(here, '..', 'src', 'img');
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(path.resolve(here, '..', 'src', 'data'), { recursive: true });

// priority order: the first capture that shows a picture wins
const sources = {
  w: [['home-1440', 1440], ['section', 1440]],
  s: [['full-390', 390]],
};

const idOf = (src) => (src.match(/ctf\/([0-9a-f]{8})/) || [])[1];

(async () => {
  const manifest = {};
  const titles = {};
  for (const [variant, list] of Object.entries(sources)) {
    for (const [dir, width] of list) {
      const json = JSON.parse(fs.readFileSync(path.join(here, dir, 'capture.json'), 'utf8'));
      const shot = path.join(here, dir, `screenshot-${width}.png`);
      const meta = await sharp(shot).metadata();
      // the outline belongs to the first width of a capture
      const outline = json.outline;
      const outlineWidth = json.viewport ? json.viewport.w : width;
      if (outlineWidth !== width) {
        console.log(`skip ${dir} at ${width}: outline is for ${outlineWidth}`);
        continue;
      }
      const pageW = json.page ? json.page.w : width;
      const imgs = [];
      outline.forEach((el, i) => {
        if (el.tag !== 'img' || !el.src || !idOf(el.src)) return;
        const next = outline.slice(i + 1, i + 14).find((e) => /^h[23]$/.test(e.tag) && e.text);
        imgs.push({ ...el, title: next && next.text });
      });
      const overlap = (a, b) => {
        const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
        const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
        return (x * y) / (a.w * a.h);
      };
      for (let i = 0; i < imgs.length; i++) {
        const el = imgs[i];
        const id = idOf(el.src);
        const b = el.box;
        if (el.title && b.w >= 80) titles[el.title] = titles[el.title] || id;
        if (b.w < 28 || b.h < 28) continue;
        if (b.y < 900 || b.x < 0 || b.x + b.w > pageW + 1 || b.y + b.h > meta.height) continue;
        // an advert hidden behind a later picture
        if (imgs.slice(i + 1, i + 3).some((o) => overlap(b, o.box) > 0.5)) continue;
        manifest[id] = manifest[id] || { alt: el.alt || '' };
        const kind = b.w <= 40 ? 'a' : variant;
        if (manifest[id][kind]) continue;
        const name = `${id}-${kind}.${kind === 'a' ? 'png' : 'jpg'}`;
        let img = sharp(shot).extract({
          left: Math.round(b.x), top: Math.round(b.y),
          width: Math.min(Math.round(b.w), meta.width - Math.round(b.x)),
          height: Math.round(b.h),
        });
        img = kind === 'a' ? img.png() : img.jpeg({ quality: 84, mozjpeg: true });
        await img.toFile(path.join(out, name));
        manifest[id][kind] = name;
        manifest[id][kind + 'Size'] = [Math.round(b.w), Math.round(b.h)];
      }
    }
  }
  await tablet(manifest);
  fs.writeFileSync(path.resolve(here, '..', 'src', 'data', 'images.json'), JSON.stringify({ manifest, titles }, null, 1));
  const v = Object.values(manifest);
  console.log('pictures', v.length, 'wide', v.filter((m) => m.w).length, 'small', v.filter((m) => m.s).length, 'avatars', v.filter((m) => m.a).length);
  console.log('titles', Object.keys(titles).length);
})();

async function tablet(manifest) {
  const shot = path.join(here, 'home-768', 'screenshot-768.png');
  const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => { const i = (y * info.width + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const busy = (y) => [0, 1, 3, 764, 766, 767].some((x) => { const [r, g, b] = px(x, y); return Math.min(r, g, b) < 234; });
  const runs = [];
  let start = -1, holes = 0;
  for (let y = 900; y <= info.height; y++) {
    const on = y < info.height && busy(y);
    if (on) { if (start < 0) start = y; holes = 0; }
    else if (start >= 0 && (++holes > 10 || y >= info.height)) {
      const end = y - holes + 1;
      if (end - start >= 400 && end - start <= 460) runs.push(start);
      start = -1; holes = 0;
    }
  }
  const sig = async (input) => sharp(input).resize(64, 27, { fit: 'cover' }).greyscale().raw().toBuffer();
  const known = [];
  for (const [id, m] of Object.entries(manifest)) {
    if (m.w && m.wSize[0] > 900) known.push([id, await sig(path.join(out, m.w))]);
    else if (m.s && m.sSize[0] > 300) known.push([id, await sig(path.join(out, m.s))]);
  }
  let used = 0;
  for (const y of runs) {
    if (y + 432 > info.height) continue;
    const buf = await sharp(shot).extract({ left: 0, top: y, width: 768, height: 432 }).png().toBuffer();
    const a = await sig(buf);
    let best = null, score = 1e9;
    for (const [id, b] of known) {
      let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]);
      d /= a.length; if (d < score) { score = d; best = id; }
    }
    if (score < 14) {
      const name = best + '-t.jpg';
      await sharp(buf).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(out, name));
      manifest[best].t = name; used++;
    }
  }
  console.log('tablet runs', runs.length, 'matched', used);
}
