import { TestBed } from '@angular/core/testing';
import { FIRE_SPARKS, FLAMES, CrestFire } from './crest-fire';

const SMALLEST_SAFE_FLASH_CYCLE_SECONDS = 1 / 3;

describe('CrestFire', () => {
  async function render() {
    await TestBed.configureTestingModule({ imports: [CrestFire] }).compileComponents();
    const fixture = TestBed.createComponent(CrestFire);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('puts an outer flame and a core flame on each of the four exhausts, hidden from the screen reader', async () => {
    const root = await render();
    const flames = root.querySelectorAll('.flame');
    expect(flames).toHaveLength(8);
    expect(Array.from(flames).every((flame) => flame.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('has sparks rising from the exhausts, also hidden from the screen reader', async () => {
    const root = await render();
    const sparks = root.querySelectorAll('.spark');
    expect(sparks).toHaveLength(4);
    expect(Array.from(sparks).every((spark) => spark.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('paints the outer and the core flames with different gradients, and both gradients exist', async () => {
    const root = await render();
    const fills = new Set(Array.from(root.querySelectorAll('.flame rect')).map((rect) => rect.getAttribute('fill')));
    expect(fills.size).toBe(2);
    const gradientIds = Array.from(fills).map((fill) => /^url\(#([^)]+)\)$/.exec(fill ?? '')?.[1] ?? '');
    expect(gradientIds.every((id) => root.querySelector(`[id="${id}"]`) !== null)).toBe(true);
  });

  it('gives each fire its own gradient ids, so two fires on the page do not share them', async () => {
    await TestBed.configureTestingModule({ imports: [CrestFire] }).compileComponents();
    const first = TestBed.createComponent(CrestFire);
    const second = TestBed.createComponent(CrestFire);
    await first.whenStable();
    const idsOf = (fixture: typeof first) =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('radialGradient')).map(
        (gradient) => gradient.id,
      );
    expect(idsOf(first).some((id) => idsOf(second).includes(id))).toBe(false);
  });

  it('keeps every flame cycle, out and back, from 1.04 s up, so nothing flashes more than 3 times a second', () => {
    const cycles = FLAMES.map((flame) => flame.cycleSeconds * 2);
    expect(Math.min(...cycles)).toBeGreaterThanOrEqual(SMALLEST_SAFE_FLASH_CYCLE_SECONDS);
    expect(Math.min(...cycles)).toBeCloseTo(1.04);
  });

  it('keeps every spark cycle above one second', () => {
    expect(Math.min(...FIRE_SPARKS.map((spark) => spark.cycleSeconds))).toBeGreaterThanOrEqual(1);
  });
});
