import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const svgPath = path.join(rootDir, 'public', 'icon.svg');

async function main() {
  const svgBuffer = await readFile(svgPath);

  // PWA icons
  const pwaDir = path.join(rootDir, 'public', 'icons');
  await mkdir(pwaDir, { recursive: true });
  await sharp(svgBuffer).resize(192, 192).png().toFile(path.join(pwaDir, 'icon-192.png'));
  await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(pwaDir, 'icon-512.png'));
  await sharp(svgBuffer).resize(180, 180).png().toFile(path.join(pwaDir, 'apple-touch-icon.png'));

  // Android mipmap icons (if android/ platform has been initialized)
  const androidResDir = path.join(rootDir, 'android', 'app', 'src', 'main', 'res');
  if (existsSync(androidResDir)) {
    const densities = [
      { folder: 'mipmap-mdpi', size: 48 },
      { folder: 'mipmap-hdpi', size: 72 },
      { folder: 'mipmap-xhdpi', size: 96 },
      { folder: 'mipmap-xxhdpi', size: 144 },
      { folder: 'mipmap-xxxhdpi', size: 192 },
    ];

    for (const { folder, size } of densities) {
      const targetDir = path.join(androidResDir, folder);
      await mkdir(targetDir, { recursive: true });
      await sharp(svgBuffer).resize(size, size).png().toFile(path.join(targetDir, 'ic_launcher.png'));
      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(path.join(targetDir, 'ic_launcher_round.png'));
      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(path.join(targetDir, 'ic_launcher_foreground.png'));
    }
    console.log('Generated PWA icons + Android mipmap icons.');
  } else {
    console.log('Generated PWA icons (android/ not created yet).');
  }
}

main().catch((err) => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
