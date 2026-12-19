import { test, expect } from '@playwright/test';
import { answerWithoutCurrentChampionship } from './support/supabase-rest';

const phoneViewport = { width: 390, height: 844 };

test.describe('tela Regras', () => {
  test('shows the points table of the 2027 weights, checked against the table of the ADR-0008', async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('regras');
    const rows = page.locator('tbody tr');
    await expect(rows).toHaveCount(30);
    const cells = async (index: number) => rows.nth(index).locator('th, td').allTextContents();
    expect(await cells(0)).toEqual(['1º', '35', '42', '53', '63', '70']);
    expect(await cells(29)).toEqual(['30º', '1', '1', '2', '2', '2']);
    await expect(page.locator('thead ckm-weight-badge')).toHaveText([
      'Peso 1,0x',
      'Peso 1,2x',
      'Peso 1,5x',
      'Peso 1,8x',
      'Peso 2,0x',
    ]);
    await expect(page.locator('thead .table__final')).toHaveCount(1);
    await page.screenshot({ path: testInfo.outputPath(`regras-${testInfo.project.name}.png`) });
  });

  test('swaps the table for a list per weight at 320px, with no horizontal scroll', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('regras');
    await expect(page.locator('.weight-list')).toHaveCount(5);
    await expect(page.locator('table')).toBeHidden();
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    await page.screenshot({ path: testInfo.outputPath(`regras-320-${testInfo.project.name}.png`) });
  });

  test.describe('sem campeonato atual', () => {
    test.use({ serviceWorkers: 'block' });

    test('shows the empty state with the coat of arms, and still shows the rules text', async ({ page }, testInfo) => {
      await page.setViewportSize(phoneViewport);
      await answerWithoutCurrentChampionship(page);
      await page.goto('regras');
      await expect(page.getByRole('heading', { name: 'Sem campeonato por aqui' })).toBeVisible();
      await expect(page.getByAltText('Brasão da Copa Kart Metal')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Bônus' })).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath(`estado-vazio-${testInfo.project.name}.png`) });
    });
  });
});
