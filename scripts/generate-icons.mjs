import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDirectory = join(rootDirectory, 'scripts', 'assets');
const publicDirectory = join(rootDirectory, 'apps', 'web', 'public');
const outputDirectory = join(publicDirectory, 'icons');

const appArt = {
  path: join(sourceDirectory, 'icon-pwa-maskable-proposta.jpg'),
  mime: 'image/jpeg',
  transparent: false,
};
const monogram = {
  path: join(sourceDirectory, 'monograma-favicon-proposta.jpg'),
  mime: 'image/jpeg',
  transparent: false,
};
const crest = {
  path: join(rootDirectory, 'docs', 'plano', 'apoio', 'marca', 'logo-oficial.png'),
  mime: 'image/png',
  transparent: true,
};

const icons = [
  { name: 'icon-192.png', size: 192, source: crest },
  { name: 'icon-512.png', size: 512, source: crest },
  { name: 'apple-touch-icon.png', size: 180, source: appArt },
  { name: 'favicon-32.png', size: 32, source: monogram },
];

const maskableIcon = { name: 'icon-maskable-512.png', size: 512, limitInBytes: 100 * 1024 };

const forbiddenMarkers = ['c2pa', 'jumb', 'Exif', 'caBX', 'XML:com.adobe.xmp'];
const faviconSvgLimitInBytes = 2048;

function readPngSize(buffer) {
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function findForbiddenMarkers(buffer) {
  const content = buffer.toString('latin1');
  return forbiddenMarkers.filter((marker) => content.includes(marker));
}

async function renderPng(browser, size, source) {
  const imageBase64 = readFileSync(source.path).toString('base64');
  const background = source.transparent ? 'transparent' : '#121417';
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(
    `<style>html,body{margin:0;background:${background}}img{display:block;width:${size}px;height:${size}px}</style>` +
      `<img src="data:${source.mime};base64,${imageBase64}">`,
  );
  await page.locator('img').evaluate((image) => image.decode());
  const png = await page.screenshot({ type: 'png', omitBackground: source.transparent });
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

const maskableBuffer = readFileSync(join(outputDirectory, maskableIcon.name));
const maskableSize = readPngSize(maskableBuffer);
if (maskableSize.width !== maskableIcon.size || maskableSize.height !== maskableIcon.size) {
  problems.push(
    `${maskableIcon.name}: expected ${maskableIcon.size}x${maskableIcon.size}, got ${maskableSize.width}x${maskableSize.height}`,
  );
}
if (maskableBuffer.length > maskableIcon.limitInBytes) {
  problems.push(`${maskableIcon.name}: ${maskableBuffer.length} bytes, limit ${maskableIcon.limitInBytes}`);
}
const maskableMarkers = findForbiddenMarkers(maskableBuffer);
if (maskableMarkers.length > 0) {
  problems.push(`${maskableIcon.name}: contains ${maskableMarkers.join(', ')}`);
}
rows.push({
  file: `icons/${maskableIcon.name}`,
  dimension: `${maskableSize.width}x${maskableSize.height}`,
  bytes: maskableBuffer.length,
});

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
