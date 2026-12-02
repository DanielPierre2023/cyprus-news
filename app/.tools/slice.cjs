// Cuts a captured screenshot into readable pieces.
// usage: node slice.cjs <input.png> <outDir> <prefix> <sliceHeight> [x y w h scale]
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

(async () => {
  const [src, outDir, prefix, sliceH, x, y, w, h, scale] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const meta = await sharp(src).metadata();
  if (x !== undefined) {
    const left = +x, top = +y;
    const width = Math.min(+w, meta.width - left);
    const height = Math.min(+h, meta.height - top);
    let img = sharp(src).extract({ left, top, width, height });
    if (scale) img = img.resize({ width: Math.round(width * +scale), kernel: 'lanczos3' });
    await img.png().toFile(path.join(outDir, `${prefix}.png`));
    return;
  }
  const sh = +sliceH;
  for (let i = 0; i * sh < meta.height; i++) {
    const height = Math.min(sh, meta.height - i * sh);
    await sharp(src)
      .extract({ left: 0, top: i * sh, width: meta.width, height })
      .png()
      .toFile(path.join(outDir, `${prefix}-${String(i).padStart(2, '0')}.png`));
  }
  console.log(prefix, meta.width, meta.height);
})();
