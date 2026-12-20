import { TestBed } from '@angular/core/testing';
import { InicioHero } from './inicio-hero';

describe('InicioHero', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function render(title = 'Copa Exemplo 2027') {
    await TestBed.configureTestingModule({ imports: [InicioHero] }).compileComponents();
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

  it('draws the track and three floating objects, hidden from the screen reader', async () => {
    const { root } = await render();
    expect(root.querySelector('.world')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('ckm-scenery-floor')).not.toBeNull();
    const kinds = Array.from(root.querySelectorAll('ckm-scenery-object .object svg')).length;
    expect(kinds).toBe(3);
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
