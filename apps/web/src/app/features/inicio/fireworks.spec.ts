import { TestBed } from '@angular/core/testing';
import { BURSTS, FIREWORKS_END_MILLISECONDS, FIREWORKS_PARTICLE_MILLISECONDS, Fireworks } from './fireworks';

const SMALLEST_SAFE_FLASH_CYCLE_MILLISECONDS = 1000 / 3;

describe('Fireworks', () => {
  async function render() {
    await TestBed.configureTestingModule({ imports: [Fireworks] }).compileComponents();
    const fixture = TestBed.createComponent(Fireworks);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('fires three bursts of 18 particles, hidden from the screen reader', async () => {
    const root = await render();
    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelectorAll('.burst')).toHaveLength(3);
    expect(root.querySelectorAll('.particle')).toHaveLength(54);
  });

  it('spreads the 18 particles of a burst all around it', async () => {
    const root = await render();
    const angles = Array.from(root.querySelectorAll<HTMLElement>('.burst:first-child .particle')).map((particle) =>
      Number.parseFloat(particle.style.getPropertyValue('--particle-angle')),
    );
    expect(angles).toHaveLength(18);
    expect(Math.min(...angles)).toBe(0);
    expect(Math.max(...angles)).toBe(340);
  });

  it('uses the four colors of the podium and the card', async () => {
    const root = await render();
    const colors = new Set(Array.from(root.querySelectorAll('.particle')).map((particle) => particle.className));
    expect(colors.size).toBe(4);
  });

  it('starts a burst every 0.6 s, so no more than 2 bursts begin in any second', () => {
    const delays = BURSTS.map((burst) => burst.delayMilliseconds);
    expect(delays).toEqual([0, 600, 1200]);
    expect(delays[1] - delays[0]).toBeGreaterThanOrEqual(SMALLEST_SAFE_FLASH_CYCLE_MILLISECONDS);
  });

  it('is gone in 2.5 s, with every particle lighting and fading once', () => {
    expect(FIREWORKS_END_MILLISECONDS).toBeLessThanOrEqual(2500);
    expect(FIREWORKS_PARTICLE_MILLISECONDS).toBeGreaterThanOrEqual(SMALLEST_SAFE_FLASH_CYCLE_MILLISECONDS);
  });
});
