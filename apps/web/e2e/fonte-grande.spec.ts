import { test, expect, type Page } from '@playwright/test';

const phoneViewport = { width: 390, height: 844 };
const largeSystemFontInPixels = 32;
const minimumTouchTargetInPixels = 48;
const contentOfRoute: Record<string, string> = {
  inicio: 'ckm-countdown',
  classificacao: 'ckm-ranking-row',
  etapas: 'ckm-stage-card',
  regras: '.rule',
};
const routes = Object.keys(contentOfRoute);

async function useLargeSystemFont(page: Page): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send('Page.enable');
  await session.send('Page.setFontSizes', { fontSizes: { standard: largeSystemFontInPixels } });
}

async function textBeyondTheScreen(page: Page, screenWidth: number): Promise<string[]> {
  return page.evaluate((width) => {
    const beyond: string[] = [];
    for (const element of document.querySelectorAll('body *')) {
      const style = getComputedStyle(element);
      if (style.display === 'none' || element.closest('.visually-hidden') !== null) {
        continue;
      }
      const hasOwnText = [...element.childNodes].some(
        (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== '',
      );
      const rect = element.getBoundingClientRect();
      if (hasOwnText && rect.width > 1 && (rect.right > width + 1 || rect.left < -1)) {
        beyond.push(`${element.className.split(' ')[0]} "${element.textContent.trim().slice(0, 20)}"`);
      }
    }
    return beyond;
  }, screenWidth);
}

test.describe('fonte grande do sistema, 32 px no lugar de 16 px (1.4.4)', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'android', 'O Page.setFontSizes do CDP só existe no Chromium');
    await page.setViewportSize(phoneViewport);
    await useLargeSystemFont(page);
  });

  for (const route of routes) {
    test(`keeps every text inside the screen and the page without horizontal scroll, on /${route}`, async ({
      page,
    }) => {
      await page.goto(route);
      await expect(page.locator(contentOfRoute[route] ?? '').first()).toBeVisible();
      await expect(page.getByRole('status', { name: 'Carregando' })).toBeHidden();
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('32px');
      expect(await textBeyondTheScreen(page, phoneViewport.width)).toEqual([]);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(phoneViewport.width);
    });
  }

  test('does not put the weight badge over the title of a stage card', async ({ page }) => {
    await page.goto('etapas');
    await expect(page.locator('ckm-stage-card').first()).toBeVisible();
    const overlaps = await page.evaluate(() => {
      const found: string[] = [];
      for (const card of document.querySelectorAll('ckm-stage-card')) {
        const title = card.querySelector('.card__title');
        const badge = card.querySelector('ckm-weight-badge');
        if (title === null || badge === null) {
          continue;
        }
        const range = document.createRange();
        range.selectNodeContents(title);
        const text = range.getBoundingClientRect();
        const box = badge.getBoundingClientRect();
        const width = Math.min(text.right, box.right) - Math.max(text.left, box.left);
        const height = Math.min(text.bottom, box.bottom) - Math.max(text.top, box.top);
        if (width > 1 && height > 1) {
          found.push(title.textContent.trim());
        }
      }
      return found;
    });
    expect(overlaps).toEqual([]);
  });

  test('keeps the logo inside the header', async ({ page }) => {
    await page.goto('inicio');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { logoTop, headerTop } = await page.evaluate(() => ({
      logoTop: document.querySelector('.wordmark')?.getBoundingClientRect().top ?? 0,
      headerTop: document.querySelector('header')?.getBoundingClientRect().top ?? 0,
    }));
    expect(logoTop).toBeGreaterThanOrEqual(headerTop);
  });

  test('keeps the four tabs visible, with their labels and a touch target of 48 px', async ({ page }) => {
    await page.goto('inicio');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const links = page.getByRole('navigation', { name: 'Principal' }).getByRole('link');
    await expect(links).toHaveCount(4);
    for (const index of [0, 1, 2, 3]) {
      const box = await links.nth(index).boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(minimumTouchTargetInPixels);
      expect((box?.x ?? -1) + (box?.width ?? 0)).toBeLessThanOrEqual(phoneViewport.width + 1);
      await expect(links.nth(index)).toBeInViewport({ ratio: 1 });
    }
  });
});
