import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const phoneViewport = { width: 390, height: 844 };
const narrowestViewport = { width: 320, height: 640 };
const deepRoute = 'classificacao';

test.describe('tela vazia', () => {
  test('opens at the Pages base path', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('campeonato');
    await expect(page).toHaveTitle('Início · Copa Kart Metal');
  });

  test('opens the same screen on a deep route served by 404.html', async ({ page }) => {
    const response = await page.goto(deepRoute);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Classificação');
  });

  test('serves a manifest with relative start_url and scope', async ({ request }) => {
    const response = await request.get('manifest.webmanifest');
    expect(response.ok()).toBe(true);
    const manifest = (await response.json()) as Record<string, unknown>;
    expect(manifest['start_url']).toBe('./');
    expect(manifest['scope']).toBe('./');
    expect(manifest['name']).toBe('Copa Kart Metal');
    expect(manifest['lang']).toBe('pt-BR');
  });

  test('loads Oswald and Roboto Condensed from the app and never from Google Fonts', async ({ page }) => {
    const requestedHosts: string[] = [];
    page.on('request', (request) => {
      requestedHosts.push(new URL(request.url()).hostname);
    });
    await page.goto('./');
    await page.evaluate(async () => {
      await Promise.all([document.fonts.load('700 1rem Oswald'), document.fonts.load('400 1rem "Roboto Condensed"')]);
    });
    const loadedFamilies = await page.evaluate(() =>
      [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replaceAll('"', '')),
    );
    expect(loadedFamilies).toContain('Oswald');
    expect(loadedFamilies).toContain('Roboto Condensed');
    expect(await page.evaluate(() => document.fonts.check('700 1rem Oswald'))).toBe(true);
    expect(
      requestedHosts.filter((host) => host.includes('fonts.googleapis.com') || host.includes('fonts.gstatic.com')),
    ).toEqual([]);
  });

  test('does not scroll horizontally at 320px', async ({ page }) => {
    await page.setViewportSize(narrowestViewport);
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });

  test('has no contrast or critical accessibility violations at 390x844', async ({ page }, testInfo) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    const blocking = violations.filter(
      (violation) => violation.id === 'color-contrast' || violation.impact === 'critical',
    );
    expect(blocking.map((violation) => violation.id)).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`tela-vazia-${testInfo.project.name}.png`) });
  });
});

test.describe('service worker', () => {
  test('becomes active in the production build', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'android', 'A inspeção do service worker só existe no Chromium');
    await page.goto('./');
    const active = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      return registration.active?.state;
    });
    expect(['activating', 'activated']).toContain(active);
  });
});
