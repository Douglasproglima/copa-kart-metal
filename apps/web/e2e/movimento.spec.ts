import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { expectNoHorizontalScroll } from './support/horizontal-scroll';
import { waitForTransitionsToSettle, waitUntilNothingMoves } from './support/transitions';

const bandAnimationNames = ['scenery-road', 'crest-float', 'shade-shrink', 'flame-lick', 'spark-rise'];
const phoneViewport = { width: 390, height: 844 };
const maxTiltDegrees = 6;
const cardStepInMilliseconds = 70;
const rowStepInMilliseconds = 45;
const allowedAnimatedProperties = new Set(['transform', 'opacity', 'offset', 'easing', 'composite', 'computedOffset']);

interface AnimationReport {
  readonly name: string;
  readonly properties: string[];
  readonly delay: number;
  readonly duration: number;
  readonly iterations: number;
}

async function goTo(page: Page, screen: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: screen }).click();
}

async function readAnimations(page: Page): Promise<AnimationReport[]> {
  return page.evaluate(() =>
    document.getAnimations().map((animation) => {
      const timing = animation.effect?.getComputedTiming();
      const common = {
        delay: Number(timing?.delay),
        duration: Number(timing?.duration),
        iterations: Number(timing?.iterations),
      };
      if (animation instanceof CSSTransition) {
        return { ...common, name: animation.transitionProperty, properties: [animation.transitionProperty] };
      }
      const keyframes = animation.effect instanceof KeyframeEffect ? animation.effect.getKeyframes() : [];
      const name = animation instanceof CSSAnimation ? animation.animationName : animation.id;
      return { ...common, name, properties: [...new Set(keyframes.flatMap(Object.keys))] };
    }),
  );
}

function tiltOf(inlineTransform: string): { x: number; y: number } {
  const match = /rotateX\((-?[\d.]+)deg\) rotateY\((-?[\d.]+)deg\)/.exec(inlineTransform);
  return { x: Number(match?.[1]), y: Number(match?.[2]) };
}

test.describe('o movimento do app', () => {
  test.use({ reducedMotion: 'no-preference' });

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.addInitScript(() => {
      const counted = window as unknown as { startedTransitions: number };
      counted.startedTransitions = 0;
      if ('startViewTransition' in document) {
        const original = document.startViewTransition.bind(document);
        document.startViewTransition = ((callback?: ViewTransitionUpdateCallback) => {
          counted.startedTransitions += 1;
          return original(callback);
        }) as typeof document.startViewTransition;
      }
    });
    await page.goto('inicio');
    await expect(page.getByRole('status', { name: 'Carregando' })).toBeHidden({ timeout: 15_000 });
    await expect(page.locator('.podium, .next').first()).toBeVisible();
    await waitForTransitionsToSettle(page);
  });

  test('leans a card up to 6 degrees to the side of the finger while it is held, and puts it back on release', async ({
    page,
  }) => {
    const card = page.locator('ckm-stage-card .ckm-steel-card').first();
    const box = await card.boundingBox();
    if (box === null) {
      throw new Error('The card is not on the screen');
    }
    await page.mouse.move(box.x + box.width - 4, box.y + 4);
    await page.mouse.down();
    const held = tiltOf(await card.evaluate((element) => (element as HTMLElement).style.transform));
    expect(held.y).toBeGreaterThan(0);
    expect(Math.abs(held.x)).toBeLessThanOrEqual(maxTiltDegrees);
    expect(Math.abs(held.y)).toBeLessThanOrEqual(maxTiltDegrees);
    await page.mouse.move(box.x + 4, box.y + box.height - 4);
    const other = tiltOf(await card.evaluate((element) => (element as HTMLElement).style.transform));
    expect(other.y).toBeLessThan(0);
    await page.mouse.up();
    await expect.poll(() => card.evaluate((element) => (element as HTMLElement).style.transform)).toBe('');
  });

  test('brings the cards of the new screen in one after the other, 70 ms apart', async ({ page }) => {
    await goTo(page, 'Etapas');
    await expect(page.locator('ckm-stage-card').first()).toBeVisible();
    const cards = page.locator('ckm-stage-card[data-enter]');
    await expect(cards).toHaveCount(7);
    const delays = (await readAnimations(page))
      .filter((animation) => animation.name === 'ckm-card-in')
      .map((animation) => animation.delay);
    const sorted = [...delays].sort((first, second) => first - second);
    expect(sorted.length).toBeGreaterThanOrEqual(7);
    expect(sorted[1] - sorted[0]).toBe(cardStepInMilliseconds);
    expect(sorted[2] - sorted[1]).toBe(cardStepInMilliseconds);
  });

  test('brings the rows of the standings in from top to bottom, 45 ms apart', async ({ page }) => {
    await goTo(page, 'Classificação');
    await expect(page.locator('ckm-ranking-row').first()).toBeVisible();
    const delays = (await readAnimations(page))
      .filter((animation) => animation.name === 'ckm-row-in')
      .map((animation) => animation.delay)
      .sort((first, second) => first - second);
    expect(delays.slice(0, 4)).toEqual([
      0,
      rowStepInMilliseconds,
      rowStepInMilliseconds * 2,
      rowStepInMilliseconds * 3,
    ]);
  });

  test('slides the orange background between Geral and Por etapa, with only the transform changing', async ({
    page,
  }) => {
    await goTo(page, 'Classificação');
    const indicator = page.locator('.indicator');
    await expect(indicator).toBeVisible();
    await waitForTransitionsToSettle(page);
    const before = await indicator.boundingBox();
    await page.getByRole('tab', { name: 'Por etapa' }).click();
    const transitionProperty = await indicator.evaluate((element) => getComputedStyle(element).transitionProperty);
    expect(transitionProperty).toBe('transform');
    const selectedTab = await page.getByRole('tab', { name: 'Por etapa' }).boundingBox();
    await expect
      .poll(async () => (await indicator.boundingBox())?.x, { timeout: 5000 })
      .toBeCloseTo(selectedTab?.x ?? 0, 0);
    const after = await indicator.boundingBox();
    expect((after?.x ?? 0) - (before?.x ?? 0)).toBeGreaterThan(100);
    expect(after?.width).toBeCloseTo(before?.width ?? 0, 0);
  });

  test('moves only the transform and the opacity, and nothing repeats but the band of the Início, on the way to every screen', async ({
    page,
  }, testInfo) => {
    const seen: AnimationReport[] = [];
    for (const screen of ['Classificação', 'Etapas', 'Regras', 'Início']) {
      await goTo(page, screen);
      await expect(page.locator('main h1')).toBeVisible();
      seen.push(...(await readAnimations(page)));
      await waitForTransitionsToSettle(page);
    }
    const properties = new Set(seen.flatMap((animation) => animation.properties));
    expect([...properties].filter((property) => !allowedAnimatedProperties.has(property))).toEqual([]);
    expect(seen.length).toBeGreaterThan(0);
    expect(
      seen.filter(
        (animation) => animation.iterations !== 1 && !bandAnimationNames.some((name) => animation.name.endsWith(name)),
      ),
    ).toEqual([]);
    const shortest = Math.min(
      ...seen.filter((animation) => animation.duration > 0).map((animation) => animation.duration),
    );
    testInfo.annotations.push({ type: 'ciclo mais curto (ms)', description: String(shortest) });
    expect(shortest).toBeGreaterThanOrEqual(90);
  });

  test('slides the screen towards the tab touched: to the end going forward, to the start going back', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'android', 'A troca de tela por View Transitions é provada no Chromium');
    const direction = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--ckm-slide-dir'));
    await goTo(page, 'Classificação');
    await expect.poll(direction).toBe('1');
    await goTo(page, 'Início');
    await expect.poll(direction).toBe('-1');
    expect(
      await page.evaluate(() => (window as unknown as { startedTransitions: number }).startedTransitions),
    ).toBeGreaterThanOrEqual(2);
  });

  test('has no contrast or critical violations once the motion settles, on the four screens, and no horizontal scroll at 320px', async ({
    page,
  }) => {
    for (const screen of ['Classificação', 'Etapas', 'Regras', 'Início']) {
      await goTo(page, screen);
      await expect(page.locator('main h1')).toBeVisible();
      await waitUntilNothingMoves(page);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations.filter(
        (violation) => violation.id === 'color-contrast' || violation.impact === 'critical',
      );
      expect(blocking.map((violation) => `${screen}: ${violation.id}`)).toEqual([]);
    }
    await page.setViewportSize({ width: 320, height: 640 });
    await expectNoHorizontalScroll(page);
  });
});

test.describe('com "reduzir movimento"', () => {
  test.use({ reducedMotion: 'reduce' });

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('inicio');
    await expect(page.locator('.next').first()).toBeVisible();
  });

  test('does not lean the card, does not number the cards to come in, and leaves nothing moving on the way to another screen', async ({
    page,
  }) => {
    const card = page.locator('ckm-stage-card .ckm-steel-card').first();
    const box = await card.boundingBox();
    if (box === null) {
      throw new Error('The card is not on the screen');
    }
    await page.mouse.move(box.x + box.width - 4, box.y + 4);
    await page.mouse.down();
    expect(await card.evaluate((element) => (element as HTMLElement).style.transform)).toBe('');
    await page.mouse.up();
    await goTo(page, 'Etapas');
    await expect(page.locator('ckm-stage-card').first()).toBeVisible();
    await expect(page.locator('[data-enter]')).toHaveCount(0);
    const running = (await readAnimations(page)).filter((animation) => animation.duration > 1);
    expect(running).toEqual([]);
  });

  test('puts the background of the tab on the selected one at once', async ({ page }) => {
    await goTo(page, 'Classificação');
    await expect(page.locator('.indicator')).toBeVisible();
    const before = await page.locator('.indicator').boundingBox();
    await page.getByRole('tab', { name: 'Por etapa' }).click();
    await expect
      .poll(async () => (await page.locator('.indicator').boundingBox())?.x)
      .toBeGreaterThan((before?.x ?? 0) + 100);
  });
});
