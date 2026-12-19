import { chromium } from '@playwright/test';
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceFile = join(rootDirectory, 'docs', 'plano', 'apoio', 'marca', 'logo-oficial.png');
const outputDirectory = join(rootDirectory, 'apps', 'web', 'public', 'brand');
const outputFile = join(outputDirectory, 'brasao.webp');

const displayedSizeInCssPixels = 192;
const pixelDensity = 2;
const renderedSize = displayedSizeInCssPixels * pixelDensity;
const webpQuality = 0.85;
const minimumDisplayedSizeInCssPixels = 160;
const forbiddenMarkers = ['c2pa', 'jumb', 'Exif', 'XML:com.adobe.xmp'];

async function renderWebp(browser) {
  const page = await browser.newPage();
  const logoBase64 = readFileSync(sourceFile).toString('base64');
  await page.setContent(`<img src="data:image/png;base64,${logoBase64}">`);
  const webpBase64 = await page.locator('img').evaluate(
    async (image, { size, quality }) => {
      await image.decode();
      const canvas = image.ownerDocument.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      canvas.getContext('2d').drawImage(image, 0, 0, size, size);
      return canvas.toDataURL('image/webp', quality).split(',')[1];
    },
    { size: renderedSize, quality: webpQuality },
  );
  await page.close();
  return Buffer.from(webpBase64, 'base64');
}

if (displayedSizeInCssPixels < minimumDisplayedSizeInCssPixels) {
  console.error(
    `The coat of arms is shown at ${displayedSizeInCssPixels}px, below ${minimumDisplayedSizeInCssPixels}px`,
  );
  process.exit(1);
}

mkdirSync(outputDirectory, { recursive: true });
const browser = await chromium.launch();
const webp = await renderWebp(browser);
await browser.close();

const markers = forbiddenMarkers.filter((marker) => webp.toString('latin1').includes(marker));
if (markers.length > 0) {
  console.error(`brasao.webp contains ${markers.join(', ')}`);
  process.exit(1);
}

writeFileSync(outputFile, webp);
console.table([
  { file: 'brand/brasao.webp', dimension: `${renderedSize}x${renderedSize}`, bytes: statSync(outputFile).size },
]);
