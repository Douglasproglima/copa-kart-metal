import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { expectNoHorizontalScroll } from './support/horizontal-scroll';
import { expectNoOverlap } from './support/overlap';
import { failTheConfirmedDriversRead } from './support/supabase-rest';

const phoneViewport = { width: 390, height: 844 };
const zoomed200Viewport = { width: 195, height: 844 };

test.describe('tela Etapas, com o seed', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('etapas');
    await expect(page.locator('ckm-stage-card')).toHaveCount(7);
  });

  test('lists the seven stages of the current championship in order, with the big number and one word beside it', async ({
    page,
  }) => {
    const cards = page.locator('ckm-stage-card');
    await expect(cards.locator('.card__number')).toHaveText(['1', '2', '3', '4', '5', '6', '7']);
    await expect(cards.getByRole('heading')).toHaveText([
      'Etapa',
      'Etapa',
      'Etapa',
      'Etapa',
      'Etapa',
      'Etapa',
      'Final',
    ]);
  });

  test('lets the screen reader hear the number with the word, and the Final with its number', async ({ page }) => {
    const headings = page.locator('ckm-stage-card').getByRole('heading');
    await expect(headings.first()).toHaveAccessibleName('Etapa 1');
    await expect(headings.nth(5)).toHaveAccessibleName('Etapa 6');
    await expect(headings.nth(6)).toHaveAccessibleName('Final, etapa 7');
  });

  test('puts the weight badge under the word, with nothing on top of anything, at 195px (200% zoom over 390px)', async ({
    page,
  }) => {
    await page.setViewportSize(zoomed200Viewport);
    await page.reload();
    await expect(page.locator('ckm-stage-card')).toHaveCount(7);
    for (const index of [0, 3, 4, 6]) {
      const card = page.locator('ckm-stage-card').nth(index);
      await card.scrollIntoViewIfNeeded();
      await expectNoOverlap([
        card.locator('.card__number'),
        card.getByRole('heading'),
        card.locator('ckm-weight-badge'),
        card.locator('.card__body'),
      ]);
      const word = await card.getByRole('heading').boundingBox();
      const badge = await card.locator('ckm-weight-badge').boundingBox();
      expect(badge?.y).toBeGreaterThanOrEqual((word?.y ?? 0) + (word?.height ?? 0));
    }
    await expectNoHorizontalScroll(page);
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
  test('says how many are confirmed on the next stage and opens the list with the update time', async ({ page }) => {
    const toggle = page.getByRole('button', { name: /pilotos confirmados/ });
    await expect(toggle).toContainText('21 pilotos confirmados');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const items = page.locator('.confirmed__list li');
    await expect(items).toHaveCount(21);
    await expect(items.first()).toHaveText('Piloto 01');
    await expect(page.locator('.confirmed__list')).not.toContainText('Piloto 18');
    await expect(page.locator('.confirmed__note')).toHaveText(
      /^Lista sujeita a alteração\. Atualizada em \d{2}\/\d{2}, \d{1,2}h(\d{2})?\.$/,
    );
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(items.first()).toBeHidden();
  });

  test('keeps the open list free of contrast and critical violations at 390x844, with no horizontal scroll at 320px', async ({
    page,
  }, testInfo) => {
    await page.getByRole('button', { name: /pilotos confirmados/ }).click();
    await expect(page.locator('.confirmed__list li').first()).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    const blocking = violations.filter(
      (violation) => violation.id === 'color-contrast' || violation.impact === 'critical',
    );
    expect(blocking.map((violation) => violation.id)).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath('etapas-confirmados-' + testInfo.project.name + '.png') });
    await page.setViewportSize({ width: 320, height: 640 });
    await expectNoHorizontalScroll(page);
  });
});

test.describe('tela Etapas, com a leitura dos confirmados falhando', () => {
  test('still lists the seven stages, with no confirmed line', async ({ page }) => {
    await failTheConfirmedDriversRead(page);
    await page.setViewportSize(phoneViewport);
    await page.goto('etapas');
    await expect(page.locator('ckm-stage-card')).toHaveCount(7);
    await expect(page.locator('ckm-stage-card').nth(4)).toContainText('Próxima corrida');
    await expect(page.getByRole('button', { name: /pilotos confirmados/ })).toHaveCount(0);
  });
});
