import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { failTheConfirmedDriversRead, localSupabaseRestUrl } from './support/supabase-rest';
import { expectNoHorizontalScroll } from './support/horizontal-scroll';

const phoneViewport = { width: 390, height: 844 };
const narrowestViewport = { width: 320, height: 640 };
const oneLineBadgeMaxHeight = 40;

function stageRow(id: number, status: string, startsAt: string | null) {
  return {
    id,
    stage_number: id,
    title: `Etapa ${String(id)}`,
    location: 'Kartódromo Exemplo',
    starts_at: startsAt,
    status,
    weight: 1.2,
    is_final: false,
  };
}

function finalRow(id: number, startsAt: string) {
  return { ...stageRow(id, 'upcoming', startsAt), title: 'Final', weight: 2.0, is_final: true };
}

async function serveStages(page: Page, stages: object[]): Promise<void> {
  const tables: Record<string, object[]> = {
    championships: [{ id: 1, name: 'Copa do teste' }],
    stages,
    drivers: [{ id: 1, nickname: 'Piloto 01', photo_path: null, draw_order: null }],
    race_results: [],
  };
  await page.route(`${localSupabaseRestUrl}/*`, async (route) => {
    const table = new URL(route.request().url()).pathname.split('/').pop() ?? '';
    await route.fulfill({
      json: tables[table] ?? [],
      headers: { 'access-control-allow-origin': '*', date: new Date().toUTCString() },
    });
  });
}

test.describe('tela Início, com o seed', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('inicio');
    await expect(page.locator('.next')).toBeVisible();
  });

  test('shows the next stage with its place, date, weight and a countdown', async ({ page }) => {
    const card = page.locator('.next');
    await expect(card.getByRole('heading', { level: 2 })).toHaveText('Etapa');
    await expect(card.getByRole('heading', { level: 2 })).toHaveAccessibleName('Etapa 5');
    await expect(card.locator('.card__number')).toHaveText('5');
    await expect(card).toContainText('Kartódromo Exemplo');
    await expect(card).toContainText('13/03 às 18:00');
    await expect(card.locator('ckm-weight-badge')).toContainText('Peso 1,5x');
    await expect(card.locator('ckm-countdown [role="timer"]')).toHaveAttribute('aria-label', /^Faltam \d+ dias?, /);
  });

  test('uses the name of the current championship, from the database, as the title', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Copa Exemplo 2027');
  });

  test('shows the discard badge and leads to the standings', async ({ page }) => {
    await expect(page.locator('ckm-discard-badge')).toHaveCount(1);
    await page.getByRole('link', { name: 'Ver a classificação' }).click();
    await expect(page).toHaveURL(/\/classificacao$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Classificação');
  });

  test('keeps the weight badge on one line at 320px, on the Início and on the Classificação', async ({ page }) => {
    await page.setViewportSize(narrowestViewport);
    await expect(page.locator('.next ckm-weight-badge .badge')).toBeVisible();
    const homeHeight = await page
      .locator('.next ckm-weight-badge .badge')
      .evaluate((badge) => badge.getBoundingClientRect().height);
    expect(homeHeight).toBeLessThan(oneLineBadgeMaxHeight);
    await page.goto('classificacao');
    await expect(page.locator('.next ckm-weight-badge .badge')).toBeVisible();
    const standingsHeight = await page
      .locator('.next ckm-weight-badge .badge')
      .evaluate((badge) => badge.getBoundingClientRect().height);
    expect(standingsHeight).toBeLessThan(oneLineBadgeMaxHeight);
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
    await page.screenshot({ path: testInfo.outputPath('inicio-confirmados-' + testInfo.project.name + '.png') });
    await page.setViewportSize({ width: 320, height: 640 });
    await expectNoHorizontalScroll(page);
  });

  test('has no contrast or critical accessibility violations at 390x844, and no horizontal scroll at 320px', async ({
    page,
  }, testInfo) => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    const blocking = violations.filter(
      (violation) => violation.id === 'color-contrast' || violation.impact === 'critical',
    );
    expect(blocking.map((violation) => violation.id)).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`inicio-${testInfo.project.name}.png`) });
    await page.setViewportSize(narrowestViewport);
    await expectNoHorizontalScroll(page);
  });
});

test.describe('tela Início, com dados fabricados', () => {
  test('says "Data a definir", with no countdown, for an upcoming stage without a date', async ({ page }) => {
    await serveStages(page, [stageRow(1, 'finished', null), stageRow(2, 'upcoming', null)]);
    await page.goto('inicio');
    await expect(page.locator('.next')).toContainText('Data a definir');
    await expect(page.locator('ckm-countdown')).toHaveCount(0);
  });

  test('writes the name the database gives, not a fixed text', async ({ page }) => {
    await serveStages(page, [stageRow(1, 'upcoming', '2099-04-24T21:00:00+00:00')]);
    await page.goto('inicio');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Copa do teste');
  });

  test('highlights the Final', async ({ page }) => {
    await serveStages(page, [finalRow(1, '2099-04-24T21:00:00+00:00')]);
    await page.goto('inicio');
    await expect(page.locator('.next .ckm-steel-card--active')).toHaveCount(1);
    await expect(page.locator('.next').getByRole('heading', { level: 2 })).toHaveText('Final');
  });

  test('takes the number of the Final from the stage number, so the championship may have more or less than seven', async ({
    page,
  }) => {
    await serveStages(page, [{ ...finalRow(1, '2099-04-24T21:00:00+00:00'), stage_number: 9 }]);
    await page.goto('inicio');
    const heading = page.locator('.next').getByRole('heading', { level: 2 });
    await expect(heading).toHaveText('Final');
    await expect(heading).toHaveAccessibleName('Final, etapa 9');
    await expect(page.locator('.next .card__number')).toHaveText('9');
  });

  test('says the championship is over when there is no stage left', async ({ page }) => {
    await serveStages(page, [stageRow(1, 'finished', null), stageRow(2, 'cancelled', null)]);
    await page.goto('inicio');
    await expect(page.locator('.next h2')).toHaveText('O campeonato terminou');
    await expect(page.getByRole('link', { name: 'Ver a classificação' })).toBeVisible();
  });
});

test.describe('tela Início, com a leitura dos confirmados falhando', () => {
  test('still shows the next stage, the countdown and the way to the standings, with no confirmed line', async ({
    page,
  }) => {
    await failTheConfirmedDriversRead(page);
    await page.setViewportSize(phoneViewport);
    await page.goto('inicio');
    const card = page.locator('.next');
    await expect(card.getByRole('heading', { level: 2 })).toHaveText('Etapa');
    await expect(card.getByRole('heading', { level: 2 })).toHaveAccessibleName('Etapa 5');
    await expect(card.locator('.card__number')).toHaveText('5');
    await expect(page.locator('ckm-countdown')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver a classificação' })).toBeVisible();
    await expect(page.getByRole('button', { name: /pilotos confirmados/ })).toHaveCount(0);
    await expect(page.getByText('NÃO DEU PARA CARREGAR', { exact: false })).toHaveCount(0);
  });
});
