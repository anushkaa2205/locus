import sharp from 'sharp';
const [src, out, h = 1700, per = 4] = process.argv.slice(2);
const m = await sharp(src).metadata();
const cols = [];
for (let y = 0; y < m.height; y += +h) cols.push(await sharp(src).extract({ left: 0, top: y, width: m.width, height: Math.min(+h, m.height - y) }).toBuffer());
for (let i = 0; i * per < cols.length; i++) {
  const part = cols.slice(i * per, i * per + per);
  await sharp({ create: { width: m.width * per + 20 * (per - 1), height: +h, channels: 3, background: '#888' } })
    .composite(part.map((b, k) => ({ input: b, left: k * (m.width + 20), top: 0 })))
    .resize({ height: 1500 }).jpeg({ quality: 78 }).toFile(`${out}-${i}.jpg`);
}
console.log(m.width, m.height, cols.length);
