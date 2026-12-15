import sharp from 'sharp';
import fs from 'node:fs';
const dir = 'public/photos';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jpg'));
const tiles = [];
for (const f of files) {
  const buf = fs.readFileSync(`${dir}/${f}`);
  const out = await sharp(buf).resize({ width: 1400, withoutEnlargement: true }).jpeg({ quality: 74, mozjpeg: true }).toBuffer();
  fs.writeFileSync(`${dir}/${f}`, out);
  tiles.push({ f, t: await sharp(out).resize(360, 240, { fit: 'cover' }).toBuffer() });
  console.log(f, Math.round(out.length / 1024) + 'KB');
}
if (process.argv[2]) {
  const cols = 4, rows = Math.ceil(tiles.length / cols);
  await sharp({ create: { width: cols * 360, height: rows * 240, channels: 3, background: '#000' } })
    .composite(tiles.map((t, i) => ({ input: t.t, left: (i % cols) * 360, top: Math.floor(i / cols) * 240 })))
    .jpeg().toFile(process.argv[2]);
  console.log(tiles.map(t => t.f).join(' '));
}
