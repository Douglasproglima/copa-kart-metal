import { test, expect } from '@playwright/test';
import { rejectRestCallsWithoutApikey } from './support/supabase-rest';

const contextOfSeed = 'Depois da Etapa 3';

test.describe('dados do campeonato no casco', () => {
  test.describe('sem service worker', () => {
    test.use({ serviceWorkers: 'block' });

    test('reads the current championship with the apikey and shows after which stage the standings are', async ({
      page,
    }) => {
      await rejectRestCallsWithoutApikey(page);
      await page.goto('./');
      await expect(page.getByRole('banner')).toContainText(contextOfSeed);
      await expect(page.getByRole('status', { name: 'Carregando' })).toBeHidden();
    });
  });

  test('keeps the data on screen with no internet, and says when it is from', async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.name !== 'android', 'A inspeção do service worker só existe no Chromium');
    await page.goto('./');
    await page.evaluate(async () => navigator.serviceWorker.ready);
    await page.reload();
    expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    await expect(page.getByRole('banner')).toContainText(contextOfSeed);
    await page.reload();
    await expect(page.getByRole('banner')).toContainText(contextOfSeed);

    await context.setOffline(true);
    await page.reload();

    await expect(page.getByRole('banner')).toContainText(contextOfSeed);
    await expect(
      page.getByText(/Sem internet\. Você está vendo os dados de \d{2}\/\d{2}, às \d{2}:\d{2}/),
    ).toBeVisible();
  });
});
