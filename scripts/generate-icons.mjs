import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDirectory = join(rootDirectory, 'docs', 'plano', 'apoio', 'icones');
const publicDirectory = join(rootDirectory, 'apps', 'web', 'public');
const outputDirectory = join(publicDirectory, 'icons');

const appArt = 'icon-pwa-maskable-proposta.jpg';
const monogram = 'monograma-favicon-proposta.jpg';

const icons = [
  { name: 'icon-192.png', size: 192, source: appArt },
  { name: 'icon-512.png', size: 512, source: appArt },
  { name: 'icon-maskable-512.png', size: 512, source: appArt },
  { name: 'apple-touch-icon.png', size: 180, source: appArt },
  { name: 'favicon-32.png', size: 32, source: monogram },
];

const forbiddenMarkers = ['c2pa', 'jumb', 'Exif', 'caBX', 'XML:com.adobe.xmp'];
const faviconSvgLimitInBytes = 2048;

function readPngSize(buffer) {
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function findForbiddenMarkers(buffer) {
  const content = buffer.toString('latin1');
  return forbiddenMarkers.filter((marker) => content.includes(marker));
}

async function renderPng(browser, size, sourceFile) {
  const imageBase64 = readFileSync(join(sourceDirectory, sourceFile)).toString('base64');
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(
    `<style>html,body{margin:0;background:#121417}img{display:block;width:${size}px;height:${size}px}</style>` +
      `<img src="data:image/jpeg;base64,${imageBase64}">`,
  );
  await page.evaluate(() => document.querySelector('img').decode());
  const png = await page.screenshot({ type: 'png' });
  await page.close();
  return png;
}

mkdirSync(outputDirectory, { recursive: true });
const browser = await chromium.launch();
const rows = [];
const problems = [];

for (const icon of icons) {
  const png = await renderPng(browser, icon.size, icon.source);
  writeFileSync(join(outputDirectory, icon.name), png);
  const { width, height } = readPngSize(png);
  if (width !== icon.size || height !== icon.size) {
    problems.push(`${icon.name}: expected ${icon.size}x${icon.size}, got ${width}x${height}`);
  }
  const markers = findForbiddenMarkers(png);
  if (markers.length > 0) {
    problems.push(`${icon.name}: contains ${markers.join(', ')}`);
  }
  rows.push({ file: `icons/${icon.name}`, dimension: `${width}x${height}`, bytes: png.length });
}

await browser.close();

const faviconBytes = statSync(join(publicDirectory, 'favicon.svg')).size;
if (faviconBytes >= faviconSvgLimitInBytes) {
  problems.push(`favicon.svg: ${faviconBytes} bytes, limit ${faviconSvgLimitInBytes}`);
}
rows.push({ file: 'favicon.svg', dimension: 'vector', bytes: faviconBytes });

console.table(rows);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
