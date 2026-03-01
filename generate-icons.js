// Run with Node.js to generate icon16.png and icon48.png (requires: npm install pureimage)
const fs = require('fs');
const path = require('path');
const PImage = require('pureimage');

function drawS(ctx, size) {
  const p = Math.max(1, size * 0.08);
  const w = Math.max(1, size * 0.2);
  const h = Math.max(1, size * 0.14);
  const top = p;
  const mid = Math.round(size * 0.5 - h / 2);
  const bot = size - p - h;
  const left = p;
  const right = size - p - w;
  ctx.fillStyle = 'white';
  ctx.fillRect(left, top, size - 2 * p, h);
  ctx.fillRect(left, top, w, mid - top + h);
  ctx.fillRect(left, mid, size - 2 * p, h);
  ctx.fillRect(right, mid, w, bot - mid + h);
  ctx.fillRect(left, bot, size - 2 * p, h);
}

async function generateIcon(size, outPath) {
  const img = PImage.make(size, size);
  const ctx = img.getContext('2d');
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 0, size, size);
  drawS(ctx, size);
  await PImage.encodePNGToStream(img, fs.createWriteStream(outPath));
}

(async () => {
  try {
    const dir = __dirname;
    await generateIcon(16, path.join(dir, 'icon16.png'));
    await generateIcon(48, path.join(dir, 'icon48.png'));
    console.log('Created icon16.png and icon48.png');
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
})();
