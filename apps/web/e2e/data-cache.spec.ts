import { test, expect } from '@playwright/test';
import { anyApikey, readCurrentChampionship, rejectRestCallsWithoutApikey } from './support/supabase-rest';

const currentChampionshipName = 'Copa Exemplo 2027';

test.describe('leitura do Supabase sem service worker', () => {
  test.use({ serviceWorkers: 'block' });

  test('answers 401 to a REST call without apikey, as production does, and 200 with it', async ({ page }) => {
    await rejectRestCallsWithoutApikey(page);
    await page.goto('./');
    const withoutKey = await readCurrentChampionship(page);
    const withKey = await readCurrentChampionship(page, anyApikey);
    expect(withoutKey.status).toBe(401);
    expect(withKey.status).toBe(200);
    expect(withKey.names).toEqual([currentChampionshipName]);
  });
});

test.describe('leitura do Supabase', () => {
  test('exposes the Date header of the response to the app', async ({ page }) => {
    await page.goto('./');
    const read = await readCurrentChampionship(page, anyApikey);
    expect(read.dateHeader).not.toBeNull();
  });

  test('keeps the current championship readable offline through the service worker', async ({
    page,
    context,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'android', 'A inspeção do service worker só existe no Chromium');
    await page.goto('./');
    await page.evaluate(async () => navigator.serviceWorker.ready);
    await page.reload();
    expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    const online = await readCurrentChampionship(page, anyApikey);
    expect(online.names).toEqual([currentChampionshipName]);

    await context.setOffline(true);

    await expect
      .poll(async () => (await readCurrentChampionship(page, anyApikey)).names, { timeout: 15_000 })
      .toEqual([currentChampionshipName]);
    const offline = await readCurrentChampionship(page, anyApikey);
    expect(offline.dateHeader).toBe(online.dateHeader);
  });
});
