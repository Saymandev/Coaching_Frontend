// Deterministic format/size conversion of the approved logo; no artwork changes.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

async function main() {
  const root = path.resolve(__dirname, '..');
  const source = process.argv[2] || path.join(root, 'public/logo.png');
  const original = await fs.readFile(source);
  const square = size => sharp(original).resize(size, size, {
    fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 },
  }).png().toBuffer();
  await fs.writeFile(path.join(root, 'public/logo.png'), original);
  for (const size of [48, 192, 512]) {
    await fs.writeFile(path.join(root, `public/${size === 48 ? 'favicon48x48' : `icon-${size}`}.png`), await square(size));
  }
  await fs.writeFile(path.join(root, 'public/apple-touch-icon.png'), await sharp(await square(180)).flatten({ background: '#ffffff' }).png().toBuffer());
  const images = await Promise.all([16, 32, 48].map(square));
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2); header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((buffer, index) => {
    const entry = 6 + index * 16, size = [16, 32, 48][index];
    header[entry] = size; header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4); header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(buffer.length, entry + 8); header.writeUInt32LE(offset, entry + 12);
    offset += buffer.length;
  });
  const ico = Buffer.concat([header, ...images]);
  for (const target of ['app/favicon.ico', 'public/jahid-favicon.ico']) {
    await fs.writeFile(path.join(root, target), ico);
  }
  const appAssets = path.resolve(root, '../Student_App/assets');
  await fs.writeFile(path.join(appAssets, 'logo.png'), original);
  await fs.writeFile(path.join(appAssets, 'icon.png'), await sharp(await square(1024)).flatten({ background: '#ffffff' }).png().toBuffer());
  // Android's foreground is inset to stay inside adaptive icon safe areas.
  const foreground = await sharp(original).resize(640, 640, { fit: 'contain', background: '#00000000' }).png().toBuffer();
  await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#00000000' } })
    .composite([{ input: foreground, gravity: 'centre' }]).png().toFile(path.join(appAssets, 'adaptive-icon.png'));
  console.log('Generated web, favicon, PWA and native app assets from the approved image.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
