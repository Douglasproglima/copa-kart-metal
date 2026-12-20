import { test, expect } from '@playwright/test';

const phoneViewport = { width: 390, height: 844 };

test.describe('tela Etapas, com o seed', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('etapas');
    await expect(page.locator('ckm-stage-card')).toHaveCount(7);
  });

  test('lists the seven stages of the current championship in order', async ({ page }) => {
    const titles = await page.locator('ckm-stage-card [role="heading"]').allTextContents();
    expect(titles).toEqual(['Etapa 1', 'Etapa 2', 'Etapa 3', 'Etapa 4', 'Etapa 5', 'Etapa 6', 'Final']);
  });

  test('shows the winner of each finished stage by nickname', async ({ page }) => {
    for (const index of [0, 1, 2]) {
      await expect(page.locator('ckm-stage-card').nth(index)).toContainText(/Vencedor: Piloto \d{2}/);
    }
  });

  test('shows the cancelled stage with its tag and no winner', async ({ page }) => {
    const cancelled = page.locator('ckm-stage-card').nth(3);
    await expect(cancelled).toContainText('Cancelada');
    await expect(cancelled).not.toContainText('Vencedor');
  });

  test('shows the weight badge of the cancelled stage in grey, and the others in amber', async ({ page }) => {
    const badge = (index: number) => page.locator('ckm-stage-card').nth(index).locator('ckm-weight-badge .badge');
    const background = (index: number) => badge(index).evaluate((element) => getComputedStyle(element).backgroundColor);
    const cancelledBackground = await background(3);
    expect(cancelledBackground).toBe('rgb(82, 88, 96)');
    expect(await background(0)).not.toBe(cancelledBackground);
    await expect(badge(3)).toContainText('Peso');
  });

  test('marks the next stage, with the date at 18:00 of São Paulo and the weight', async ({ page }) => {
    const next = page.locator('ckm-stage-card').nth(4);
    await expect(next).toContainText('Próxima corrida');
    await expect(next).toContainText('13/03 às 18:00');
    await expect(next).toContainText('Peso 1,5x');
    await expect(next.locator('.ckm-steel-card--active')).toHaveCount(1);
  });

  test('says "Data a definir" for the stage without a date', async ({ page }) => {
    await expect(page.locator('ckm-stage-card').nth(5)).toContainText('Data a definir');
  });

  test('stands out the final by its orange badge, without the glow (DD-052)', async ({ page }) => {
    const final = page.locator('ckm-stage-card').nth(6);
    await final.scrollIntoViewIfNeeded();
    await expect(final).toContainText('Peso 2,0x');
    await expect(final.locator('.ckm-steel-card--active')).toHaveCount(0);
    await expect(final.locator('.badge--final')).toHaveCount(1);
    await expect(final.locator('.badge--final')).toHaveCSS('box-shadow', 'none');
  });

  test('has a single glow on the whole screen, on the next stage', async ({ page }) => {
    await expect(page.locator('.ckm-steel-card--active')).toHaveCount(1);
    await expect(page.locator('ckm-stage-card').nth(4).locator('.ckm-steel-card--active')).toHaveCount(1);
  });

  test('prints the screen at 390x844, at the top and scrolled to the final', async ({ page }, testInfo) => {
    await page.screenshot({ path: testInfo.outputPath(`etapas-${testInfo.project.name}.png`) });
    await page.locator('ckm-stage-card').nth(6).scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath(`etapas-final-${testInfo.project.name}.png`) });
  });
});
