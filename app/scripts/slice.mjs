import sharp from 'sharp';
const [src, out, h = 1800] = process.argv.slice(2);
const m = await sharp(src).metadata();
let i = 0;
for (let y = 0; y < m.height; y += +h) {
  const hh = Math.min(+h, m.height - y);
  await sharp(src).extract({ left: 0, top: y, width: m.width, height: hh }).resize({ width: Math.min(m.width, 1000) }).jpeg({ quality: 80 }).toFile(`${out}-${i++}.jpg`);
}
console.log(m.width, m.height, i);
