// Contact sheet of the cut pictures, to check them by eye.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..', 'src', 'img');
const kind = process.argv[2] || 'w';
const files = fs.readdirSync(dir).filter((f) => f.includes(`-${kind}.`));
const cols = 6, w = 240, h = 120;
(async () => {
  const comps = [];
  for (let i = 0; i < files.length; i++) {
    const buf = await sharp(path.join(dir, files[i])).resize(w - 4, h - 4, { fit: 'contain', background: '#ff00ff' }).png().toBuffer();
    const label = Buffer.from(`<svg width="${w}" height="14"><rect width="70" height="14" fill="black"/><text x="2" y="11" font-size="11" fill="yellow">${files[i].slice(0, 8)}</text></svg>`);
    comps.push({ input: buf, left: (i % cols) * w, top: Math.floor(i / cols) * h });
    comps.push({ input: label, left: (i % cols) * w, top: Math.floor(i / cols) * h });
  }
  await sharp({ create: { width: cols * w, height: Math.ceil(files.length / cols) * h, channels: 3, background: '#222' } })
    .composite(comps).png().toFile(path.join(__dirname, 'crops', `sheet-${kind}.png`));
  console.log(files.length);
})();
