import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const phoneViewport = { width: 390, height: 844 };
const narrowestViewport = { width: 320, height: 640 };

const screens = [
  { path: 'inicio', label: 'Início', heading: 'O campeonato dos amigos do Metal' },
  { path: 'classificacao', label: 'Classificação', heading: 'Classificação' },
  { path: 'etapas', label: 'Etapas', heading: 'Etapas' },
  { path: 'regras', label: 'Regras', heading: 'Regras' },
];

test.describe('barra inferior', () => {
  test('opens each of the four screens and marks the active one with aria-current', async ({ page }) => {
    await page.goto('./');
    const navigation = page.getByRole('navigation', { name: 'Principal' });
    for (const screen of screens) {
      await navigation.getByRole('link', { name: screen.label }).click();
      await expect(page).toHaveURL(new RegExp(`/${screen.path}$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(screen.heading);
      await expect(page).toHaveTitle(`${screen.label} · Copa Kart Metal`);
      await expect(navigation.locator('[aria-current="page"]')).toHaveText(screen.label);
      await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
    }
  });

  test('opens a deep route directly and marks its tab', async ({ page }) => {
    await page.goto('etapas');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Etapas');
    await expect(page.getByRole('navigation', { name: 'Principal' }).locator('[aria-current="page"]')).toHaveText(
      'Etapas',
    );
  });

  test('sends an unknown path to the Início', async ({ page }) => {
    await page.goto('caminho-que-nao-existe');
    await expect(page).toHaveURL(/\/inicio$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('campeonato');
  });
});

test.describe('tela de abertura', () => {
  test('shows the coat of arms while the first screen loads', async ({ page }, testInfo) => {
    await page.setViewportSize(phoneViewport);
    await page.route('**/chunk-*.js', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.goto('./', { waitUntil: 'commit' });
    const splash = page.getByRole('status', { name: 'Carregando' });
    await expect(splash).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`abertura-${testInfo.project.name}.png`) });
    await expect(splash).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

for (const screen of screens) {
  test.describe(`tela ${screen.label}`, () => {
    test('has no contrast or critical accessibility violations at 390x844', async ({ page }) => {
      await page.setViewportSize(phoneViewport);
      await page.goto(screen.path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations.filter(
        (violation) => violation.id === 'color-contrast' || violation.impact === 'critical',
      );
      expect(blocking.map((violation) => violation.id)).toEqual([]);
    });

    test('does not scroll horizontally at 320px', async ({ page }) => {
      await page.setViewportSize(narrowestViewport);
      await page.goto(screen.path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });
  });
}
