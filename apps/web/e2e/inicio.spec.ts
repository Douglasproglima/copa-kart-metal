import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readLineBreaks } from './support/line-breaks';
import { failTheConfirmedDriversRead, localSupabaseRestUrl, serveTables } from './support/supabase-rest';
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

interface ServedLists {
  readonly drivers?: object[];
  readonly race_results?: object[];
}

async function serveStages(page: Page, stages: object[], lists: ServedLists = {}): Promise<void> {
  const tables: Record<string, object[]> = {
    championships: [{ id: 1, name: 'Copa do teste' }],
    stages,
    drivers: lists.drivers ?? [{ id: 1, nickname: 'Piloto 01', first_name: null, photo_path: null, draw_order: null }],
    race_results: lists.race_results ?? [],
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

  test('shows the podium of the standings after the last finished stage, in the order of the Classificação', async ({
    page,
  }) => {
    const podium = page.locator('.podium');
    await expect(podium.getByRole('heading', { level: 2 })).toHaveText('Pódio até agora');
    await expect(podium).toContainText('Depois da Etapa 3');
    await expect(podium.locator('.podium__base')).toHaveText(['1º', '2º', '3º']);
    const podiumNames = await podium.locator('.podium__name').allTextContents();
    await page.goto('classificacao');
    await expect(page.locator('ckm-ranking-row').first()).toBeVisible();
    const standingsNames = await page.locator('ckm-ranking-row .name').allTextContents();
    expect(podiumNames).toEqual(standingsNames.slice(0, 3));
  });

  test('writes the podium points like the standings does: big number in the heading font, small pts beside it', async ({
    page,
  }) => {
    const style = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((element) => {
          const computed = getComputedStyle(element);
          return { family: computed.fontFamily, weight: computed.fontWeight, size: parseFloat(computed.fontSize) };
        });
    const podiumPoints = await style('.podium__points');
    const podiumUnit = await style('.podium__unit');
    expect(podiumPoints.family).toContain('Oswald');
    expect(podiumPoints.weight).toBe('700');
    expect(podiumUnit.size).toBeLessThan(podiumPoints.size);
    await page.goto('classificacao');
    await expect(page.locator('ckm-ranking-row').first()).toBeVisible();
    const rowPoints = await style('ckm-ranking-row .points');
    expect(podiumPoints.size).toBe(rowPoints.size);
    expect(podiumPoints.family).toBe(rowPoints.family);
  });

  test('puts the podium below the next stage and above the discard badge, with a single glow on the screen', async ({
    page,
  }) => {
    const top = async (selector: string) => (await page.locator(selector).first().boundingBox())?.y ?? 0;
    expect(await top('.next')).toBeLessThan(await top('.podium'));
    expect(await top('.podium')).toBeLessThan(await top('ckm-discard-badge'));
    await expect(page.locator('.ckm-steel-card--active')).toHaveCount(1);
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
    await expect(items.first()).toHaveText('Ana Paula');
    await expect(page.locator('.confirmed__list')).not.toContainText('Piloto 18');
    await expect(page.locator('.confirmed__note')).toHaveText(
      /^A lista pode mudar\. Atualizada em \d{2}\/\d{2} às \d{2}:\d{2}\.$/,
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
  const longNames = ['Maximiliano-Alexandrino', 'Bartolomeu-Desembargador', 'Cristovao-Montenegrino'];
  const resultOf = (driverId: number, position: number) => ({
    stage_id: 1,
    driver_id: driverId,
    completed: true,
    finish_position: position,
    pole: false,
    fastest_lap: false,
    kart_number: null,
  });

  test('keeps the podium inside the screen at 320px, with long nicknames', async ({ page }, testInfo) => {
    await serveStages(page, [stageRow(1, 'finished', null), stageRow(2, 'upcoming', '2099-04-24T21:00:00+00:00')], {
      drivers: longNames.map((nickname, index) => ({
        id: index + 1,
        nickname,
        first_name: null,
        photo_path: null,
        draw_order: null,
      })),
      race_results: longNames.map((_, index) => resultOf(index + 1, index + 1)),
    });
    await page.setViewportSize(narrowestViewport);
    await page.goto('inicio');
    await expect(page.locator('.podium__name')).toHaveText(longNames);
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: testInfo.outputPath(`inicio-podio-320-${testInfo.project.name}.png`) });
  });

  const podiumLists = {
    drivers: longNames.map((nickname, index) => ({
      id: index + 1,
      nickname,
      first_name: null,
      photo_path: null,
      draw_order: null,
    })),
    race_results: longNames.map((_, index) => resultOf(index + 1, index + 1)),
  };

  test('names the podium "Pódio até agora" while the Final is not finished', async ({ page }) => {
    await serveStages(page, [stageRow(1, 'finished', null), finalRow(2, '2099-04-24T21:00:00+00:00')], podiumLists);
    await page.goto('inicio');
    await expect(page.locator('.podium h2')).toHaveText('Pódio até agora');
    await expect(page.locator('.podium__after')).toHaveText('Depois da Etapa 1');
  });

  test('names the podium "Campeões do campeonato" once the Final is finished', async ({ page }) => {
    const finalFinished = { ...finalRow(2, '2099-04-24T21:00:00+00:00'), status: 'finished' };
    await serveStages(page, [stageRow(1, 'finished', null), finalFinished], podiumLists);
    await page.goto('inicio');
    await expect(page.locator('.podium h2')).toHaveText('Campeões do campeonato');
    await expect(page.locator('.podium__after')).toHaveCount(0);
  });

  test('names the podium "Campeões do campeonato" when the Final was cancelled, with "O campeonato terminou"', async ({
    page,
  }) => {
    const finalCancelled = { ...finalRow(2, '2099-04-24T21:00:00+00:00'), status: 'cancelled' };
    await serveStages(page, [stageRow(1, 'finished', null), finalCancelled], podiumLists);
    await page.goto('inicio');
    await expect(page.locator('.podium h2')).toHaveText('Campeões do campeonato');
    await expect(page.locator('.next h2')).toHaveText('O campeonato terminou');
    await expect(page.locator('.podium__after')).toHaveCount(0);
  });

  test('names the podium "Campeões do campeonato" at the end of a championship with no Final', async ({ page }) => {
    await serveStages(page, [stageRow(1, 'finished', null), stageRow(2, 'finished', null)], podiumLists);
    await page.goto('inicio');
    await expect(page.locator('.podium h2')).toHaveText('Campeões do campeonato');
    await expect(page.locator('.podium__after')).toHaveCount(0);
  });

  test('draws one step per position, with the names that tie stacked and the "empate" tag, inside 320px', async ({
    page,
  }) => {
    const names = ['Maximiliano-Alexandrino', 'Bartolomeu-Desembargador', 'Cristovao-Montenegrino'];
    await serveStages(page, [stageRow(1, 'finished', null), stageRow(2, 'upcoming', '2099-04-24T21:00:00+00:00')], {
      drivers: names.map((nickname, index) => ({
        id: index + 1,
        nickname,
        first_name: null,
        photo_path: null,
        draw_order: null,
      })),
      race_results: [resultOf(1, 1), resultOf(2, 1), resultOf(3, 3)],
    });
    await page.setViewportSize(narrowestViewport);
    await page.goto('inicio');
    await expect(page.locator('.podium__step--1 .podium__name')).toHaveText([
      'Bartolomeu-Desembargador',
      'Maximiliano-Alexandrino',
    ]);
    await expect(page.locator('.podium__step--1 .podium__tie')).toHaveText('empate');
    await expect(page.locator('.podium__step--2')).toHaveCount(0);
    await expect(page.locator('.podium__step--3 .podium__name')).toHaveText('Cristovao-Montenegrino');
    await expect(page.locator('.podium__tie')).toHaveCount(1);
    await expectNoHorizontalScroll(page);
  });

  test('does not show the podium before the first stage is finished', async ({ page }) => {
    await serveStages(page, [stageRow(1, 'upcoming', '2099-04-24T21:00:00+00:00')]);
    await page.goto('inicio');
    await expect(page.locator('.next')).toBeVisible();
    await expect(page.locator('.podium')).toHaveCount(0);
  });

  test('says "Data a definir", with no countdown, for an upcoming stage without a date', async ({ page }) => {
    await serveStages(page, [stageRow(1, 'finished', null), stageRow(2, 'upcoming', null)]);
    await page.goto('inicio');
    await expect(page.locator('.next')).toContainText('Data a definir');
    await expect(page.locator('ckm-countdown')).toHaveCount(0);
    await expect(page.locator('.ckm-steel-card--active')).toHaveCount(0);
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

test.describe('o pódio do Início com empate', () => {
  test.use({ serviceWorkers: 'block' });

  const stage = (id: number, status: string) => ({
    id,
    stage_number: id,
    title: `Etapa ${String(id)}`,
    location: null,
    starts_at: status === 'upcoming' ? '2099-01-01T21:00:00+00:00' : null,
    status,
    weight: 1.0,
    is_final: false,
  });
  const driver = (id: number, nickname: string, firstName: string | null) => ({
    id,
    nickname,
    first_name: firstName,
    photo_path: null,
    draw_order: null,
  });
  const result = (stageId: number, driverId: number, position: number) => ({
    stage_id: stageId,
    driver_id: driverId,
    completed: true,
    finish_position: position,
    pole: false,
    fastest_lap: false,
    kart_number: null,
  });
  const withATieForThird = {
    championships: [{ id: 1, name: 'Copa do teste' }],
    stages: [stage(1, 'finished'), stage(2, 'finished'), stage(3, 'upcoming')],
    drivers: [
      driver(1, 'Trovão Cabeludo', 'Wellington'),
      driver(2, 'Dinamite', null),
      driver(3, 'Faísca', null),
      driver(4, 'Relâmpago', 'Rui'),
    ],
    race_results: [result(1, 1, 1), result(1, 2, 2), result(2, 1, 1), result(2, 2, 2)],
    stage_entries: [],
  };
  const elevatedBackground = 'rgb(42, 46, 52)';

  test('writes the names of each step as a list, and puts a label behind each name that tied', async ({ page }) => {
    await serveTables(page, withATieForThird);
    await page.setViewportSize(phoneViewport);
    await page.goto('inicio');
    const tiedNames = page.locator('.podium__step--tied .podium__name');
    await expect(tiedNames).toHaveText(['Faísca', 'Relâmpago (Rui)']);
    for (const name of await tiedNames.all()) {
      expect(await name.evaluate((item) => getComputedStyle(item).backgroundColor)).toBe(elevatedBackground);
    }
    const single = page.locator('.podium__step--1 .podium__name');
    expect(await single.evaluate((item) => getComputedStyle(item).backgroundColor)).not.toBe(elevatedBackground);
    await expect(page.locator('.podium__step--3 ul.podium__names > li')).toHaveCount(2);
  });

  test('keeps every name whole, with no ")" alone on a line, at 390px and at 320px', async ({ page }, testInfo) => {
    await serveTables(page, withATieForThird);
    for (const width of [390, 360, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('inicio');
      await expect(page.locator('.podium__name').first()).toBeVisible();
      expect(await readLineBreaks(page, '.podium__name')).toEqual({ brokenWords: [], lonelyClosingParentheses: [] });
      await expectNoHorizontalScroll(page);
      await page
        .locator('.podium')
        .screenshot({ path: testInfo.outputPath(`podio-empate-${String(width)}-${testInfo.project.name}.png`) });
    }
  });

  test('turns the steps into a list from 1st to 3rd, each step across the card, when the card is narrow', async ({
    page,
  }) => {
    await serveTables(page, withATieForThird);
    await page.setViewportSize(narrowestViewport);
    await page.goto('inicio');
    await expect(page.locator('.podium__base')).toHaveCount(3);
    const bases = await page
      .locator('.podium__base')
      .evaluateAll((items) =>
        items.map((item) => ({ top: item.getBoundingClientRect().top, text: item.textContent.trim() })),
      );
    expect(bases.sort((first, second) => first.top - second.top).map((base) => base.text)).toEqual(['1º', '2º', '3º']);
    const cardBox = await page.locator('.podium').boundingBox();
    const baseBox = await page.locator('.podium__step--1 .podium__base').boundingBox();
    expect(baseBox?.width ?? 0).toBeGreaterThan((cardBox?.width ?? 0) - 64);
    const tiedBox = await page.locator('.podium__step--3 .podium__name').first().boundingBox();
    expect(Math.abs((tiedBox?.width ?? 0) - (baseBox?.width ?? 1))).toBeLessThanOrEqual(1);
  });

  test('keeps every name whole and nothing scrolling with the system font at 32px', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'android', 'O Page.setFontSizes do CDP só existe no Chromium');
    await serveTables(page, withATieForThird);
    await page.setViewportSize(phoneViewport);
    const session = await page.context().newCDPSession(page);
    await session.send('Page.enable');
    await session.send('Page.setFontSizes', { fontSizes: { standard: 32 } });
    await page.goto('inicio');
    await expect(page.locator('.podium__name').first()).toBeVisible();
    expect(await readLineBreaks(page, '.podium__name')).toEqual({ brokenWords: [], lonelyClosingParentheses: [] });
    await expectNoHorizontalScroll(page);
    await page.locator('.podium').screenshot({ path: testInfo.outputPath('podio-empate-fonte-32-android.png') });
  });
});
