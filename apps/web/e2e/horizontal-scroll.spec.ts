import { test, expect } from '@playwright/test';
import { expectNoHorizontalScroll } from './support/horizontal-scroll';

const narrowestViewport = { width: 320, height: 640 };
const widerThanTheScreenInPixels = 400;

test.describe('a conferência de rolagem horizontal', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(narrowestViewport);
    await page.goto('inicio');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('passes on a screen that fits in 320px', async ({ page }) => {
    await expectNoHorizontalScroll(page);
  });

  test('catches a 400px element on a 320px screen, on the emulated phone too', async ({ page }) => {
    await page.evaluate((width) => {
      const wide = document.createElement('div');
      wide.style.width = `${String(width)}px`;
      wide.style.height = '10px';
      document.body.append(wide);
    }, widerThanTheScreenInPixels);
    await expect(expectNoHorizontalScroll(page)).rejects.toThrow();
  });
});
