import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SplashTimer } from '../../layout/splash/splash-timer';
import { CREST_PATH } from '../../ui/scenery/crest';
import { InicioHero } from './inicio-hero';

describe('InicioHero', () => {
  const openingElapsed = signal(true);

  beforeEach(() => {
    openingElapsed.set(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function render(title = 'Copa Exemplo 2027') {
    await TestBed.configureTestingModule({
      imports: [InicioHero],
      providers: [{ provide: SplashTimer, useValue: { minimumElapsed: openingElapsed.asReadonly() } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(InicioHero);
    fixture.componentRef.setInput('title', title);
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  function visibility(state: 'hidden' | 'visible') {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
    document.dispatchEvent(new Event('visibilitychange'));
  }

  it('shows the title as the page heading, with the exact text', async () => {
    const { root } = await render();
    expect(root.querySelector('h1')?.textContent).toBe('Copa Exemplo 2027');
  });

  it('draws the crest of the opening, from the same file, over the track, hidden from the screen reader', async () => {
    const { root } = await render();
    expect(root.querySelector('.world')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('.stage')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('ckm-scenery-floor')).not.toBeNull();
    expect(root.querySelector('img.crest')?.getAttribute('src')).toBe(CREST_PATH);
    expect(root.querySelector('img.crest')?.getAttribute('alt')).toBe('');
    expect(root.querySelector('ckm-crest-shade')).not.toBeNull();
  });

  it('lights the four exhausts once the opening is over', async () => {
    const { root } = await render();
    expect(root.querySelector('.crest-box ckm-crest-fire')).not.toBeNull();
  });

  it('keeps the fire out while the opening is still on the screen, and lights it when it goes', async () => {
    openingElapsed.set(false);
    const { fixture, root } = await render();
    expect(root.querySelector('ckm-crest-fire')).toBeNull();
    openingElapsed.set(true);
    await fixture.whenStable();
    expect(root.querySelector('ckm-crest-fire')).not.toBeNull();
  });

  it('runs while the app is on the screen', async () => {
    const { root } = await render();
    expect(root.classList.contains('hero--paused')).toBe(false);
    expect(root.style.getPropertyValue('--ckm-scenery-play-state')).toBe('running');
  });

  it('pauses when the app leaves the screen and runs again when it comes back', async () => {
    const { fixture, root } = await render();
    visibility('hidden');
    await fixture.whenStable();
    expect(root.classList.contains('hero--paused')).toBe(true);
    expect(root.style.getPropertyValue('--ckm-scenery-play-state')).toBe('paused');
    visibility('visible');
    await fixture.whenStable();
    expect(root.classList.contains('hero--paused')).toBe(false);
    expect(root.style.getPropertyValue('--ckm-scenery-play-state')).toBe('running');
  });

  it('starts paused when the app opens in the background', async () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    const { root } = await render();
    expect(root.classList.contains('hero--paused')).toBe(true);
  });
});
