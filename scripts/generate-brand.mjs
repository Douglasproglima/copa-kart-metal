import { chromium } from '@playwright/test';
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceFile = join(rootDirectory, 'docs', 'plano', 'apoio', 'marca', 'logo-oficial.png');
const outputDirectory = join(rootDirectory, 'apps', 'web', 'public', 'brand');
const outputFile = join(outputDirectory, 'brasao.webp');
const splashOutputFile = join(outputDirectory, 'brasao-abertura.webp');

const displayedSizeInCssPixels = 192;
const pixelDensity = 2;
const renderedSize = displayedSizeInCssPixels * pixelDensity;
const webpQuality = 0.85;
const splashWebpQuality = 0.8;
const visibleAlphaThreshold = 8;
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

async function renderTrimmedWebp(browser) {
  const page = await browser.newPage();
  const logoBase64 = readFileSync(sourceFile).toString('base64');
  await page.setContent(`<img src="data:image/png;base64,${logoBase64}">`);
  const trimmed = await page.locator('img').evaluate(
    async (image, { quality, threshold }) => {
      await image.decode();
      const source = image.ownerDocument.createElement('canvas');
      source.width = image.naturalWidth;
      source.height = image.naturalHeight;
      const context = source.getContext('2d');
      context.drawImage(image, 0, 0);
      const { data, width, height } = context.getImageData(0, 0, source.width, source.height);
      let left = width;
      let top = height;
      let right = -1;
      let bottom = -1;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          if (data[(y * width + x) * 4 + 3] > threshold) {
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
        }
      }
      const trimmedWidth = right - left + 1;
      const trimmedHeight = bottom - top + 1;
      const target = image.ownerDocument.createElement('canvas');
      target.width = trimmedWidth;
      target.height = trimmedHeight;
      target
        .getContext('2d')
        .drawImage(source, left, top, trimmedWidth, trimmedHeight, 0, 0, trimmedWidth, trimmedHeight);
      return {
        base64: target.toDataURL('image/webp', quality).split(',')[1],
        width: trimmedWidth,
        height: trimmedHeight,
      };
    },
    { quality: splashWebpQuality, threshold: visibleAlphaThreshold },
  );
  await page.close();
  return { webp: Buffer.from(trimmed.base64, 'base64'), width: trimmed.width, height: trimmed.height };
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
const splash = await renderTrimmedWebp(browser);
await browser.close();

const problems = [
  { file: 'brasao.webp', content: webp },
  { file: 'brasao-abertura.webp', content: splash.webp },
].flatMap(({ file, content }) =>
  forbiddenMarkers
    .filter((marker) => content.toString('latin1').includes(marker))
    .map((marker) => `${file} contains ${marker}`),
);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}

writeFileSync(outputFile, webp);
writeFileSync(splashOutputFile, splash.webp);
console.table([
  { file: 'brand/brasao.webp', dimension: `${renderedSize}x${renderedSize}`, bytes: statSync(outputFile).size },
  {
    file: 'brand/brasao-abertura.webp',
    dimension: `${splash.width}x${splash.height}`,
    bytes: statSync(splashOutputFile).size,
  },
]);
