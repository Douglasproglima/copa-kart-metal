import { test, expect, type Locator, type Page } from '@playwright/test';
import { expectNoHorizontalScroll } from './support/horizontal-scroll';
import { serveTables } from './support/supabase-rest';

const phoneViewport = { width: 390, height: 844 };
const narrowestViewport = { width: 320, height: 640 };
const largeSystemFontInPixels = 32;

const bothNames = 'Piloto 05 (Carlos)';
const onlyFirstName = 'Ana Paula';
const longName = 'Trovão Cabeludo (Wellington)';
const onlyNickname = 'Piloto 01';

async function useLargeSystemFont(page: Page): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send('Page.enable');
  await session.send('Page.setFontSizes', { fontSizes: { standard: largeSystemFontInPixels } });
}

async function expectInsideTheScreen(locator: Locator, screenWidth: number): Promise<void> {
  for (const element of await locator.all()) {
    const box = await element.boundingBox();
    expect(box).not.toBeNull();
    expect(box?.x).toBeGreaterThanOrEqual(-1);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(screenWidth + 1);
  }
}

test.describe('o nome do piloto, com o seed', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
  });

  test('writes Apelido (Nome), only the nickname and only the first name in the Geral of the Classificação', async ({
    page,
  }) => {
    await page.goto('classificacao');
    const names = page.locator('ckm-ranking-row .name');
    await expect(names).toHaveCount(30);
    const written = await names.allTextContents();
    expect(written).toEqual(expect.arrayContaining([bothNames, onlyFirstName, longName, onlyNickname]));
    expect(written.filter((name) => name.includes('Carlos'))).toEqual([bothNames]);
  });

  test('writes the same name in the Por etapa tab', async ({ page }) => {
    await page.goto('classificacao');
    await page.getByRole('tab', { name: 'Por etapa' }).click();
    const written = await page.locator('#panel-by-stage ckm-ranking-row .name').allTextContents();
    expect(written).toEqual(expect.arrayContaining([bothNames, onlyFirstName, longName, onlyNickname]));
  });

  test('sorts the confirmed list by the text on the screen, with the first name where there is no nickname', async ({
    page,
  }) => {
    await page.goto('etapas');
    await page.getByRole('button', { name: /pilotos confirmados/ }).click();
    const items = page.locator('.confirmed__list li');
    const written = await items.allTextContents();
    expect(written[0]).toBe(onlyFirstName);
    expect(written).toEqual(expect.arrayContaining([bothNames, longName]));
    expect(written).toEqual(
      [...written].sort(new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' }).compare),
    );
  });
});

test.describe('o nome do piloto, com dados fabricados e a tela estreita', () => {
  test.use({ serviceWorkers: 'block' });

  const stage = (id: number, status: string, startsAt: string | null) => ({
    id,
    stage_number: id,
    title: `Etapa ${String(id)}`,
    location: 'Kartódromo Exemplo',
    starts_at: startsAt,
    status,
    weight: 1.0,
    is_final: false,
  });
  const driver = (id: number, nickname: string | null, firstName: string | null) => ({
    id,
    nickname,
    first_name: firstName,
    photo_path: null,
    draw_order: null,
  });
  const result = (driverId: number, position: number) => ({
    stage_id: 1,
    driver_id: driverId,
    completed: true,
    finish_position: position,
    pole: false,
    fastest_lap: false,
    kart_number: null,
  });
  const tables = {
    championships: [{ id: 1, name: 'Copa do teste' }],
    stages: [stage(1, 'finished', null), stage(2, 'upcoming', '2099-04-24T21:00:00+00:00')],
    drivers: [
      driver(1, 'Trovão Cabeludo', 'Wellington'),
      driver(2, null, 'Ana Paula'),
      driver(3, 'Dinamite', 'Carlos'),
    ],
    race_results: [result(1, 1), result(2, 2), result(3, 3)],
    stage_entries: [],
  };

  test('shows the podium of the Início with the three ways to write the name, inside the screen at 320px', async ({
    page,
  }, testInfo) => {
    await serveTables(page, tables);
    await page.setViewportSize(narrowestViewport);
    await page.goto('inicio');
    await expect(page.locator('.podium__name')).toHaveText([longName, onlyFirstName, 'Dinamite (Carlos)']);
    await expectNoHorizontalScroll(page);
    await expectInsideTheScreen(page.locator('.podium__name'), narrowestViewport.width);
    await page.screenshot({ path: testInfo.outputPath(`podio-nomes-320-${testInfo.project.name}.png`) });
  });

  test('shows the winner of the stage with the long name, inside the screen at 320px', async ({ page }, testInfo) => {
    await serveTables(page, tables);
    await page.setViewportSize(narrowestViewport);
    await page.goto('etapas');
    const card = page.locator('ckm-stage-card').first();
    await expect(card).toContainText(`Vencedor: ${longName}`);
    await expectNoHorizontalScroll(page);
    await expectInsideTheScreen(card.locator('.card__status'), narrowestViewport.width);
    await page.screenshot({ path: testInfo.outputPath(`vencedor-nome-320-${testInfo.project.name}.png`) });
  });

  test('keeps the long name inside the screen with the system font at 32px, on the Início, the Etapas and the Classificação', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'android', 'O Page.setFontSizes do CDP só existe no Chromium');
    await serveTables(page, tables);
    await page.setViewportSize(phoneViewport);
    await useLargeSystemFont(page);
    await page.goto('inicio');
    await expect(page.locator('.podium__name').first()).toHaveText(longName);
    await expectNoHorizontalScroll(page);
    await expectInsideTheScreen(page.locator('.podium__name'), phoneViewport.width);
    await page.goto('etapas');
    await expect(page.locator('ckm-stage-card').first()).toContainText(`Vencedor: ${longName}`);
    await expectNoHorizontalScroll(page);
    await expectInsideTheScreen(page.locator('ckm-stage-card .card__status'), phoneViewport.width);
    await page.goto('classificacao');
    await expect(page.locator('ckm-ranking-row .name').first()).toHaveText(longName);
    await expectNoHorizontalScroll(page);
    await expectInsideTheScreen(page.locator('ckm-ranking-row .name'), phoneViewport.width);
  });
});
