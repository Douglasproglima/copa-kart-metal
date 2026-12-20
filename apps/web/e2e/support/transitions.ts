import { expect, type Page } from '@playwright/test';

export async function waitForTransitionsToSettle(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation instanceof CSSTransition ||
            (animation instanceof CSSAnimation && animation.effect?.getComputedTiming().iterations !== Infinity),
        )
        .map((animation) => animation.finished),
    ),
  );
}

export async function waitUntilNothingMoves(page: Page): Promise<void> {
  await expect
    .poll(async () => {
      await waitForTransitionsToSettle(page);
      await page.waitForTimeout(150);
      return page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (animation) =>
                animation.playState === 'running' && animation.effect?.getComputedTiming().iterations !== Infinity,
            ).length,
      );
    })
    .toBe(0);
}
