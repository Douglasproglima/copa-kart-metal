import { TestBed } from '@angular/core/testing';
import { PrefersReducedMotion } from './prefers-reduced-motion';
import { SPLASH_MINIMUM_DURATION_MS, SplashTimer } from './splash-timer';

describe('SplashTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function timerWith(reducedMotion: boolean): SplashTimer {
    TestBed.configureTestingModule({
      providers: [{ provide: PrefersReducedMotion, useValue: { enabled: reducedMotion } }],
    });
    return TestBed.inject(SplashTimer);
  }

  it('waits 2.5 seconds, counted from the opening, even when the data is already there', () => {
    const timer = timerWith(false);
    expect(SPLASH_MINIMUM_DURATION_MS).toBe(2500);
    expect(timer.minimumElapsed()).toBe(false);
    vi.advanceTimersByTime(SPLASH_MINIMUM_DURATION_MS - 1);
    expect(timer.minimumElapsed()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(timer.minimumElapsed()).toBe(true);
  });

  it('does not wait at all for who asked for less motion', () => {
    expect(timerWith(true).minimumElapsed()).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('drops the timer when it is destroyed', () => {
    timerWith(false);
    TestBed.resetTestingModule();
    expect(vi.getTimerCount()).toBe(0);
  });
});
