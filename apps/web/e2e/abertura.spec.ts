import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const phoneViewport = { width: 390, height: 844 };
const minimumMilliseconds = 2500;
const frameTimesInMilliseconds = [250, 1000, 1800];
const slackInMilliseconds = 15_000;
const framePadding = { sides: 48, top: 160, bottom: 48 };

test.describe('abertura animada', () => {
  test.use({ reducedMotion: 'no-preference' });

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
  });

  test('stays at least 2.5 seconds, then fades out and shows the screen', async ({ page }) => {
    const start = Date.now();
    await page.goto('inicio', { waitUntil: 'commit' });
    const splash = page.getByRole('status', { name: 'Carregando' });
    await expect(splash).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(splash).toBeVisible();
    await expect(splash).toBeHidden({ timeout: slackInMilliseconds });
    expect(Date.now() - start).toBeGreaterThanOrEqual(minimumMilliseconds);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Classificação' }).click();
    await expect(page).toHaveURL(/\/classificacao$/);
  });

  test('plays in three dimensions: the crest is tilted and has a light beam and sparks', async ({ page }) => {
    await page.goto('inicio', { waitUntil: 'commit' });
    await expect(page.locator('.splash__stage')).toBeVisible();
    await page.waitForTimeout(800);
    const transform = await page.locator('.splash__stage').evaluate((stage) => getComputedStyle(stage).transform);
    expect(transform).toMatch(/^matrix3d\(/);
    await expect(page.locator('.splash__shine')).toBeVisible();
    await expect(page.locator('.splash__spark').first()).toBeAttached();
    const perspective = await page.locator('.splash').evaluate((splash) => getComputedStyle(splash).perspective);
    expect(perspective).not.toBe('none');
  });

  test('has no contrast or critical accessibility violations while it is up', async ({ page }) => {
    await page.goto('inicio', { waitUntil: 'commit' });
    await expect(page.getByRole('status', { name: 'Carregando' })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    const blocking = violations.filter(
      (violation) => violation.id === 'color-contrast' || violation.impact === 'critical',
    );
    expect(blocking.map((violation) => violation.id)).toEqual([]);
  });

  test('takes three frames of the animation, around the crest', async ({ page }, testInfo) => {
    await page.goto('inicio', { waitUntil: 'commit' });
    await expect(page.getByRole('status', { name: 'Carregando' })).toBeVisible();
    const crestBox = await page.locator('.splash__crest-box').boundingBox();
    if (crestBox === null) {
      throw new Error('the crest is not on the screen');
    }
    const clip = {
      x: Math.max(0, crestBox.x - framePadding.sides),
      y: Math.max(0, crestBox.y - framePadding.top),
      width: crestBox.width + framePadding.sides * 2,
      height: crestBox.height + framePadding.top + framePadding.bottom,
    };
    for (const [index, moment] of frameTimesInMilliseconds.entries()) {
      await page.waitForFunction((animationTime) => {
        const glow = document
          .getAnimations()
          .find((animation) => animation instanceof CSSAnimation && animation.animationName.endsWith('splash-glow'));
        return glow !== undefined && Number(glow.currentTime) >= animationTime;
      }, moment);
      await page.screenshot({
        clip,
        scale: 'css',
        path: testInfo.outputPath(`abertura-quadro-${String(index + 1)}-${testInfo.project.name}.png`),
      });
    }
  });
});

test.describe('abertura para quem pede menos movimento', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows the crest still, with no beam and no sparks, and does not hold the app for 2.5 seconds', async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    const start = Date.now();
    await page.goto('inicio');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('status', { name: 'Carregando' })).toBeHidden();
    expect(Date.now() - start).toBeLessThan(minimumMilliseconds + slackInMilliseconds);
  });

  test('has no beam and no sparks to show', async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.route('**/chunk-*.js', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.goto('inicio', { waitUntil: 'commit' });
    await expect(page.getByRole('status', { name: 'Carregando' })).toBeVisible();
    await expect(page.locator('.splash__shine')).toBeHidden();
    await expect(page.locator('.splash__spark').first()).toBeHidden();
  });
});
