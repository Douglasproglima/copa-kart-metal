import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { expectNoHorizontalScroll } from './support/horizontal-scroll';
import {
  copyChampionshipName,
  failTheCopy,
  failTheDatabase,
  serveTheCopy,
  type DatabaseFailure,
} from './support/championship-copy';
import { localSupabaseRestUrl } from './support/supabase-rest';

const phoneViewport = { width: 390, height: 844 };
const failures: readonly DatabaseFailure[] = [540, 503, 'network'];
const copyNotice = 'Mostrando os dados de 19/12, às 9h. Os mais novos aparecem assim que o sistema voltar.';

test.use({ serviceWorkers: 'block' });

test.describe('com o Supabase fora do ar, o app mostra a cópia', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
  });

  for (const failure of failures) {
    test(`reads the copy and tells when it is from, when the database answers ${String(failure)}`, async ({ page }) => {
      await failTheDatabase(page, failure);
      await serveTheCopy(page);
      await page.goto('inicio');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(copyChampionshipName);
      await expect(page.getByRole('status').filter({ hasText: 'Mostrando os dados de' })).toHaveText(copyNotice);
      await expect(page.locator('.next')).toContainText('Kartódromo da Cópia');
      await expect(page.locator('.podium__name')).toHaveText(['Gordinho (Carlos)', 'Luz', 'Ana Paula']);
    });
  }

  test('shows the standings, the stages and the notice on every screen, with the names of the copy', async ({
    page,
  }) => {
    await failTheDatabase(page, 540);
    await serveTheCopy(page);
    await page.goto('classificacao');
    await expect(page.locator('ckm-ranking-row .name')).toHaveText(['Gordinho (Carlos)', 'Luz', 'Ana Paula']);
    await expect(page.getByRole('status').filter({ hasText: 'Mostrando os dados de' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Etapas' }).click();
    await expect(page.locator('ckm-stage-card')).toHaveCount(2);
    await expect(page.locator('ckm-stage-card').first()).toContainText('Vencedor: Gordinho (Carlos)');
    await expect(page.getByRole('status').filter({ hasText: 'Mostrando os dados de' })).toBeVisible();
  });

  test('has no contrast or critical accessibility violations with the notice, at 390x844, and no horizontal scroll at 320px', async ({
    page,
  }, testInfo) => {
    await failTheDatabase(page, 540);
    await serveTheCopy(page);
    await page.goto('inicio');
    await expect(page.getByRole('status').filter({ hasText: 'Mostrando os dados de' })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    const blocking = violations.filter(
      (violation) => violation.id === 'color-contrast' || violation.impact === 'critical',
    );
    expect(blocking.map((violation) => violation.id)).toEqual([]);
    await page.screenshot({ path: testInfo.outputPath(`aviso-copia-${testInfo.project.name}.png`) });
    await page.setViewportSize({ width: 320, height: 640 });
    await expectNoHorizontalScroll(page);
  });

  test('does not show the notice when the database answers', async ({ page }) => {
    await serveTheCopy(page);
    await page.goto('inicio');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Copa Exemplo 2027');
    await expect(page.getByRole('status').filter({ hasText: 'Mostrando os dados de' })).toHaveCount(0);
  });
});

test.describe('com o Supabase e a cópia fora do ar, o app mostra o erro', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await failTheCopy(page);
  });

  test('says the data are down, and no old text about the server sleeping, when the project is paused', async ({
    page,
  }) => {
    await failTheDatabase(page, 540);
    await page.goto('inicio');
    const alert = page.getByRole('alert');
    await expect(alert).toContainText('Os dados do campeonato estão fora do ar agora.');
    await expect(alert).toContainText('Tente de novo mais tarde.');
    await expect(alert).not.toContainText('dormindo');
    await expect(page.getByRole('status').filter({ hasText: 'Mostrando os dados de' })).toHaveCount(0);
  });

  for (const failure of [503, 'network'] as const) {
    test(`asks to check the connection when the database fails with ${String(failure)}`, async ({ page }) => {
      await failTheDatabase(page, failure);
      await page.goto('inicio');
      await expect(page.getByRole('alert')).toContainText('Não deu para carregar');
    });
  }

  test('loads the data again when the pilot touches the button and the database is back', async ({ page }) => {
    await failTheDatabase(page, 540);
    await page.goto('inicio');
    await expect(page.getByRole('alert')).toBeVisible();
    await page.unroute(`${localSupabaseRestUrl}/**`);
    await page.getByRole('button', { name: 'Tentar de novo' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Copa Exemplo 2027');
    await expect(page.getByRole('alert')).toHaveCount(0);
  });
});
