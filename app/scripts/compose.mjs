import sharp from 'sharp';
const [full, hero, out] = process.argv.slice(2);
const fm = await sharp(full).metadata();
const hm = await sharp(hero).metadata();
const h = await sharp(hero).extract({ left: 0, top: 0, width: Math.min(fm.width, hm.width), height: Math.min(fm.height, hm.height) }).toBuffer();
await sharp(full).composite([{ input: h, left: 0, top: 0 }]).png().toFile(out);
console.log('ok', fm.width, fm.height);
