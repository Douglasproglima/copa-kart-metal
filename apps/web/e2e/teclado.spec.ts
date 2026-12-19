import { test, expect, type Page } from '@playwright/test';

const phoneViewport = { width: 390, height: 844 };
const maxTabStops = 80;

interface FocusCheck {
  readonly label: string;
  readonly coveredPoints: number;
  readonly testedPoints: number;
}

const framesWithoutScrollToSettle = 3;
const settleTimeoutInMilliseconds = 3000;

async function waitForScrollToSettle(page: Page): Promise<void> {
  await page.evaluate(
    ({ frames, timeout }) =>
      new Promise<void>((resolve) => {
        const giveUp = setTimeout(resolve, timeout);
        let lastPosition = Number.NaN;
        let stillFrames = 0;
        const check = (): void => {
          stillFrames = window.scrollY === lastPosition ? stillFrames + 1 : 0;
          lastPosition = window.scrollY;
          if (stillFrames >= frames) {
            clearTimeout(giveUp);
            resolve();
            return;
          }
          requestAnimationFrame(check);
        };
        check();
      }),
    { frames: framesWithoutScrollToSettle, timeout: settleTimeoutInMilliseconds },
  );
}

async function checkFocusedElementIsNotCovered(page: Page): Promise<FocusCheck | null> {
  await waitForScrollToSettle(page);
  return page.evaluate(() => {
    const element = document.activeElement;
    if (element === null || element === document.body) {
      return null;
    }
    const rect = element.getBoundingClientRect();
    const inset = 3;
    const points: [number, number][] = [
      [rect.left + rect.width / 2, rect.top + rect.height / 2],
      [rect.left + inset, rect.top + inset],
      [rect.right - inset, rect.top + inset],
      [rect.left + inset, rect.bottom - inset],
      [rect.right - inset, rect.bottom - inset],
    ];
    const inside = points.filter(([x, y]) => x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight);
    const covered = inside.filter(([x, y]) => {
      const top = document.elementFromPoint(x, y);
      return top !== null && !element.contains(top) && !top.contains(element);
    });
    const label = (element.getAttribute('aria-label') ?? element.textContent).replace(/\s+/g, ' ').trim();
    return { label: label.slice(0, 40), coveredPoints: covered.length, testedPoints: inside.length };
  });
}

async function walkWithKeyboard(page: Page, key: 'Tab' | 'Shift+Tab', maxSteps: number): Promise<FocusCheck[]> {
  const checks: FocusCheck[] = [];
  for (let step = 0; step < maxSteps; step++) {
    await page.keyboard.press(key);
    const check = await checkFocusedElementIsNotCovered(page);
    if (check === null) {
      continue;
    }
    const backAtTheStart = checks.length > 0 && checks[0]?.label === check.label;
    if (backAtTheStart) {
      break;
    }
    checks.push(check);
  }
  return checks;
}

test.describe('foco pelo teclado', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('classificacao');
    await expect(page.locator('ckm-ranking-row').first()).toBeVisible();
  });

  test('never hides the focused element behind the header or the bottom bar when tabbing forward (2.4.11)', async ({
    page,
  }) => {
    const checks = await walkWithKeyboard(page, 'Tab', maxTabStops);
    expect(checks.length).toBeGreaterThan(30);
    expect(
      checks.filter((check) => check.coveredPoints > 0 || check.testedPoints === 0).map((check) => check.label),
    ).toEqual([]);
  });

  test('never hides the focused element behind the header or the bottom bar when tabbing back (2.4.11)', async ({
    page,
  }) => {
    const checks = await walkWithKeyboard(page, 'Shift+Tab', maxTabStops);
    expect(checks.length).toBeGreaterThan(30);
    expect(
      checks.filter((check) => check.coveredPoints > 0 || check.testedPoints === 0).map((check) => check.label),
    ).toEqual([]);
  });
});
