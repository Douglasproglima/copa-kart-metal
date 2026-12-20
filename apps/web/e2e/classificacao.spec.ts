import { test, expect, type APIRequestContext } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  computeStandings,
  driverName,
  describeStageScore,
  type DriverNameParts,
  type RaceResultInput,
  type StandingsInput,
} from '@copa-kart-metal/shared';
import { anyApikey, localSupabaseRestUrl, serveTables } from './support/supabase-rest';
import { expectNoHorizontalScroll } from './support/horizontal-scroll';
import { waitForTransitionsToSettle } from './support/transitions';

const phoneViewport = { width: 390, height: 844 };
const narrowestViewport = { width: 320, height: 640 };
const rowsChecked = 5;

interface StageRow {
  readonly id: number;
  readonly stage_number: number;
  readonly status: 'upcoming' | 'finished' | 'cancelled';
  readonly weight: number;
  readonly is_final: boolean;
}

interface DriverRow {
  readonly id: number;
  readonly nickname: string | null;
  readonly first_name: string | null;
  readonly draw_order: number | null;
}

interface ResultRow {
  readonly stage_id: number;
  readonly driver_id: number;
  readonly completed: boolean;
  readonly finish_position: number | null;
  readonly pole: boolean;
  readonly fastest_lap: boolean;
}

async function read<Row>(request: APIRequestContext, path: string): Promise<Row[]> {
  const response = await request.get(`${localSupabaseRestUrl}/${path}`, { headers: { apikey: anyApikey } });
  return (await response.json()) as Row[];
}

function toResultInput(row: ResultRow): RaceResultInput {
  const common = {
    driverId: String(row.driver_id),
    stageId: String(row.stage_id),
    pole: row.pole,
    fastestLap: row.fastest_lap,
  };
  return row.finish_position === null
    ? { ...common, completed: false, position: null }
    : { ...common, completed: true, position: row.finish_position };
}

async function seedStandingsInput(request: APIRequestContext): Promise<StandingsInput> {
  const [championship] = await read<{ id: number }>(request, 'championships?is_current=eq.true&select=id');
  const filter = `championship_id=eq.${String(championship.id)}`;
  const [stages, drivers, results] = await Promise.all([
    read<StageRow>(request, `stages?${filter}&select=id,stage_number,status,weight,is_final`),
    read<DriverRow>(request, `drivers?${filter}&select=id,nickname,first_name,draw_order&order=id`),
    read<ResultRow>(
      request,
      `race_results?${filter}&select=stage_id,driver_id,completed,finish_position,pole,fastest_lap`,
    ),
  ]);
  return {
    stages: stages.map((stage) => ({
      id: String(stage.id),
      number: stage.stage_number,
      status: stage.status,
      weightTenths: Math.round(stage.weight * 10),
      isFinal: stage.is_final,
    })),
    drivers: drivers.map((driver) => ({
      id: String(driver.id),
      name: driverName({ nickname: driver.nickname, firstName: driver.first_name } as DriverNameParts),
      drawOrder: driver.draw_order,
    })),
    results: results.map(toResultInput),
  };
}

test.describe('tela Classificação', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('classificacao');
    await expect(page.locator('ckm-ranking-row').first()).toBeVisible();
  });

  test('lists the first five rows of the Geral in the order and with the points of computeStandings', async ({
    page,
    request,
  }) => {
    const expected = computeStandings(await seedStandingsInput(request)).rows.slice(0, rowsChecked);
    const rows = page.locator('ckm-ranking-row');
    for (const [index, row] of expected.entries()) {
      await expect(rows.nth(index).locator('.name')).toHaveText(row.name);
      await expect(rows.nth(index).locator('.points')).toContainText(String(row.total));
      await expect(rows.nth(index).locator('.position')).toContainText(`${String(row.position)}º`);
    }
  });

  test('agrees with computeStandings on every position and every empate tag of the seed', async ({ page, request }) => {
    const rows = computeStandings(await seedStandingsInput(request)).rows;
    const tiedRows = rows.filter((row) => row.tied);
    const listed = page.locator('ckm-ranking-row');
    await expect(listed).toHaveCount(rows.length);
    await expect(page.locator('ckm-ranking-row .tied')).toHaveCount(tiedRows.length);
    for (const [index, row] of rows.entries()) {
      await expect(listed.nth(index).locator('.position')).toContainText(`${String(row.position)}º`);
    }
  });

  test('shows the discard badge once', async ({ page }) => {
    await expect(page.locator('ckm-discard-badge')).toHaveCount(1);
  });

  test('explains the discard and leads to its section on the Regras screen, with the title below the header', async ({
    page,
  }) => {
    await expect(page.locator('ckm-discard-badge .explanation')).toContainText('A Final sempre conta.');
    await page.getByRole('link', { name: 'Como o descarte funciona' }).click();
    await expect(page).toHaveURL(/\/regras#discard-title$/);
    const title = page.locator('#discard-title');
    await expect(title).toBeVisible();
    const headerBottom = await page
      .locator('ckm-app-header')
      .evaluate((header) => header.getBoundingClientRect().bottom);
    await expect
      .poll(() => title.evaluate((element) => element.getBoundingClientRect().top))
      .toBeGreaterThanOrEqual(headerBottom);
  });

  test('shows the next race as a one-line strip with its weight', async ({ page }) => {
    const strip = page.getByLabel('Próxima corrida');
    await expect(strip).toContainText(/^Próxima: .+ · .+/);
    await expect(strip.locator('ckm-weight-badge')).toContainText('Peso');
    const height = await strip.evaluate((element) => element.getBoundingClientRect().height);
    expect(height).toBeGreaterThanOrEqual(48);
    expect(height).toBeLessThan(80);
  });

  test('says which race the bonuses of the Geral come from', async ({ page }) => {
    await expect(page.locator('.bonus-source')).toContainText(/^Os bônus são da última corrida, a .+\.$/);
  });

  test('opens the points of each stage in the same list when a row is touched', async ({ page }) => {
    await page.locator('ckm-ranking-row button').first().click();
    await expect(page.locator('.stage-points li').first()).toContainText('Etapa 1');
    await expect(page.locator('ckm-ranking-row button').first()).toHaveAttribute('aria-expanded', 'true');
  });

  test('writes each stage of the leader with the position and the points of computeStandings, striking the discarded one', async ({
    page,
    request,
  }) => {
    const [leader] = computeStandings(await seedStandingsInput(request)).rows;
    await page.locator('ckm-ranking-row button').first().click();
    const lines = page.locator('ckm-ranking-row').first().locator('.stage-points__line');
    await expect(lines).toHaveCount(leader.stageScores.length);
    for (const [index, score] of leader.stageScores.entries()) {
      await expect(lines.nth(index).locator('.stage-points__text')).toHaveText(describeStageScore(score));
      await expect(lines.nth(index)).toHaveClass(
        score.discarded ? /stage-points__discarded/ : /^(?!.*stage-points__discarded)/,
      );
    }
  });

  test('shows the result of a stage on the Por etapa tab, with who did not complete', async ({ page }) => {
    await page.getByRole('tab', { name: 'Por etapa' }).click();
    await expect(page.getByRole('tab', { name: 'Por etapa' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-by-stage ckm-ranking-row').first()).toBeVisible();
    await expect(page.locator('#panel-by-stage .note').first()).toHaveText('Não terminou');
  });

  test('gives the winner of the stage the gold badge on the Por etapa tab', async ({ page }) => {
    await page.getByRole('tab', { name: 'Por etapa' }).click();
    const first = page.locator('#panel-by-stage .position').first();
    await expect(first).toHaveText('1º');
    await expect(first).toHaveClass(/position--gold/);
    await expect(page.locator('#panel-by-stage .position--silver')).toHaveCount(1);
    await expect(page.locator('#panel-by-stage .position--bronze')).toHaveCount(1);
  });

  for (const { file, tab, panel } of [
    { file: 'geral', tab: 'Geral', panel: 'panel-general' },
    { file: 'por-etapa', tab: 'Por etapa', panel: 'panel-by-stage' },
  ]) {
    test(`has no contrast or critical accessibility violations on the ${tab} tab, at 390x844`, async ({
      page,
    }, testInfo) => {
      await page.getByRole('tab', { name: tab }).click();
      await expect(page.locator(`#${panel}`)).toBeVisible();
      await waitForTransitionsToSettle(page);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations.filter(
        (violation) => violation.id === 'color-contrast' || violation.impact === 'critical',
      );
      expect(blocking.map((violation) => violation.id)).toEqual([]);
      await page.screenshot({ path: testInfo.outputPath(`classificacao-${file}-${testInfo.project.name}.png`) });
    });
  }

  test('does not scroll horizontally at 320px, on either tab', async ({ page }) => {
    await page.setViewportSize(narrowestViewport);
    for (const tab of ['Geral', 'Por etapa']) {
      await page.getByRole('tab', { name: tab }).click();
      await expectNoHorizontalScroll(page);
    }
  });
});

test.describe('Por etapa, quem correu e quem faltou', () => {
  const stage = {
    id: 1,
    stage_number: 1,
    title: 'Etapa 1',
    location: null,
    starts_at: null,
    status: 'finished',
    weight: 1.0,
    is_final: false,
  };
  const driver = (id: number, nickname: string) => ({
    id,
    nickname,
    first_name: null,
    photo_path: null,
    draw_order: null,
  });
  const result = (driverId: number, position: number | null) => ({
    stage_id: 1,
    driver_id: driverId,
    completed: position !== null,
    finish_position: position,
    pole: false,
    fastest_lap: false,
    kart_number: null,
  });

  test('says "Não terminou" for who ran and did not complete, and "Faltou" for who has no result', async ({ page }) => {
    await serveTables(page, {
      championships: [{ id: 1, name: 'Copa do teste' }],
      stages: [stage],
      drivers: [driver(1, 'Veloz'), driver(2, 'Quebrou'), driver(3, 'Ausente')],
      race_results: [result(1, 1), result(2, null)],
    });
    await page.setViewportSize(phoneViewport);
    await page.goto('classificacao');
    await page.getByRole('tab', { name: 'Por etapa' }).click();
    const rows = page.locator('#panel-by-stage ckm-ranking-row');
    await expect(rows).toHaveCount(3);
    await expect(rows.filter({ hasText: 'Quebrou' }).locator('.note')).toHaveText('Não terminou');
    await expect(rows.filter({ hasText: 'Ausente' }).locator('.note')).toHaveText('Faltou');
    await expect(rows.filter({ hasText: 'Veloz' }).locator('.note')).toHaveCount(0);
  });
});

test.describe('empate sem sorteio', () => {
  const stageRow = (id: number, number: number) => ({
    id,
    stage_number: number,
    title: `Etapa ${String(number)}`,
    location: null,
    starts_at: null,
    status: 'finished',
    weight: 1.0,
    is_final: false,
  });
  const driverRow = (id: number, nickname: string) => ({
    id,
    nickname,
    first_name: null,
    photo_path: null,
    draw_order: null,
  });
  const resultRow = (stageId: number, driverId: number, position: number | null) => ({
    stage_id: stageId,
    driver_id: driverId,
    completed: position !== null,
    finish_position: position,
    pole: position === null,
    fastest_lap: false,
    kart_number: null,
  });

  test('shows two drivers tied in everything with the same position, the empate tag, and the next position skipped', async ({
    page,
  }) => {
    const tables: Record<string, unknown[]> = {
      championships: [{ id: 1, name: 'Copa do teste' }],
      stages: [stageRow(1, 1), stageRow(2, 2)],
      drivers: [driverRow(1, 'Lider'), driverRow(2, 'Primeiro'), driverRow(3, 'Segundo'), driverRow(4, 'Ultimo')],
      race_results: [
        resultRow(1, 1, 1),
        resultRow(2, 1, 1),
        resultRow(1, 2, null),
        resultRow(2, 3, null),
        resultRow(1, 4, 30),
      ],
    };
    await page.route(`${localSupabaseRestUrl}/*`, async (route) => {
      const table = new URL(route.request().url()).pathname.split('/').pop() ?? '';
      await route.fulfill({
        json: tables[table] ?? [],
        headers: { 'access-control-allow-origin': '*', date: new Date().toUTCString() },
      });
    });
    await page.setViewportSize(phoneViewport);
    await page.goto('classificacao');
    const rows = page.locator('ckm-ranking-row');
    await expect(rows).toHaveCount(4);
    await expect(rows.nth(1).locator('.position')).toContainText('2º');
    await expect(rows.nth(2).locator('.position')).toContainText('2º');
    await expect(rows.nth(3).locator('.position')).toContainText('4º');
    await expect(page.locator('ckm-ranking-row .tied')).toHaveCount(2);
  });
});
