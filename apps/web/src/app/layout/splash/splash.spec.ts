import { TestBed } from '@angular/core/testing';
import { PrefersReducedMotion } from './prefers-reduced-motion';
import { SPLASH_FADE_FALLBACK_MS, Splash } from './splash';

describe('Splash', () => {
  async function open(reducedMotion: boolean, leaving: boolean) {
    await TestBed.configureTestingModule({
      imports: [Splash],
      providers: [{ provide: PrefersReducedMotion, useValue: { enabled: reducedMotion } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(Splash);
    fixture.componentRef.setInput('leaving', leaving);
    const gone = vi.fn();
    fixture.componentInstance.gone.subscribe(gone);
    await fixture.whenStable();
    return { fixture, gone, root: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => {
    vi.useRealTimers();
  });

  it('announces itself as loading, to the screen reader', async () => {
    const { root } = await open(false, false);
    const status = root.querySelector('[role="status"]');
    expect(status?.getAttribute('aria-label')).toBe('Carregando');
  });

  it('shows the crest, and hides the decoration from the screen reader', async () => {
    const { root } = await open(false, false);
    expect(root.querySelector('img.splash__crest')?.getAttribute('alt')).toBe('');
    expect(root.querySelector('.splash__shine')?.getAttribute('aria-hidden')).toBe('true');
    expect(
      Array.from(root.querySelectorAll('.splash__spark')).every(
        (spark) => spark.getAttribute('aria-hidden') === 'true',
      ),
    ).toBe(true);
  });

  it('has sparks that start at most three times a second, so nothing flashes (WCAG 2.3.1)', async () => {
    const { root } = await open(false, false);
    const starts = Array.from(root.querySelectorAll<HTMLElement>('.splash__spark')).map((spark) =>
      Number.parseFloat(spark.style.getPropertyValue('--spark-delay')),
    );
    const startsInAnySecond = starts.map((from) => starts.filter((start) => start >= from && start < from + 1).length);
    expect(Math.max(...startsInAnySecond)).toBeLessThanOrEqual(3);
  });

  it('puts the crest over a track, with the flag, the trophy, the tire and the helmet floating around it', async () => {
    const { root } = await open(false, false);
    expect(root.querySelector('ckm-scenery-floor')).not.toBeNull();
    expect(root.querySelector('.splash__world')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelectorAll('ckm-scenery-object')).toHaveLength(4);
  });

  it('lights the four exhausts of the crest', async () => {
    const { root } = await open(false, false);
    expect(root.querySelector('.splash__crest-box ckm-splash-fire')).not.toBeNull();
  });

  it('does not fade while it is not leaving', async () => {
    const { root, gone } = await open(false, false);
    expect(root.querySelector('.splash--leaving')).toBeNull();
    expect(gone).not.toHaveBeenCalled();
  });

  it('fades out when it is leaving, and announces it is gone when the fade ends', async () => {
    const { root, gone } = await open(false, true);
    const splash = root.querySelector('.splash');
    expect(splash?.classList.contains('splash--leaving')).toBe(true);
    expect(gone).not.toHaveBeenCalled();
    splash?.dispatchEvent(Object.assign(new Event('transitionend'), { propertyName: 'opacity' }));
    splash?.dispatchEvent(Object.assign(new Event('transitionend'), { propertyName: 'opacity' }));
    expect(gone).toHaveBeenCalledTimes(1);
  });

  it('ignores the end of a transition that is not the fade', async () => {
    const { root, gone } = await open(false, true);
    root
      .querySelector('.splash')
      ?.dispatchEvent(Object.assign(new Event('transitionend'), { propertyName: 'transform' }));
    expect(gone).not.toHaveBeenCalled();
  });

  it('announces it is gone anyway when the fade end never comes', async () => {
    const { fixture, gone } = await open(false, false);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    fixture.componentRef.setInput('leaving', true);
    fixture.detectChanges();
    expect(gone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(SPLASH_FADE_FALLBACK_MS);
    expect(gone).toHaveBeenCalledTimes(1);
  });

  it('is gone at once, with no fade, for who asked for less motion', async () => {
    const { gone } = await open(true, true);
    expect(gone).toHaveBeenCalledTimes(1);
  });
});
