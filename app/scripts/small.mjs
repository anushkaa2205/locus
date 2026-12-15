import sharp from 'sharp';
import fs from 'node:fs';
fs.mkdirSync('public/photos/sm', { recursive: true });
for (const f of fs.readdirSync('public/photos').filter((f) => f.endsWith('.jpg'))) {
  await sharp(`public/photos/${f}`).resize({ width: 720 }).jpeg({ quality: 72, mozjpeg: true }).toFile(`public/photos/sm/${f}`);
}
console.log('ok');
