import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SceneryKind, SceneryObject, SceneryPlacement } from './scenery-object';

const placement: SceneryPlacement = {
  left: '4%',
  top: '58%',
  size: '4.375rem',
  floorTop: '80%',
  duration: '4.2s',
  delay: '-1s',
  driftX: '0.375rem',
  driftY: '-0.875rem',
  tiltFrom: '-8deg',
  tiltTo: '6deg',
};

@Component({
  imports: [SceneryObject],
  template: `
    @for (kind of kinds; track kind) {
      <ckm-scenery-object [kind]="kind" [placement]="placement" />
    }
    <ckm-scenery-object kind="tire" [placement]="placement" />
  `,
})
class Host {
  readonly kinds: readonly SceneryKind[] = ['tire', 'helmet', 'flag', 'trophy'];
  readonly placement = placement;
}

describe('SceneryObject', () => {
  async function render() {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('draws one svg for each kind, hidden from the screen reader', async () => {
    const root = await render();
    const objects = root.querySelectorAll('.object');
    expect(objects).toHaveLength(5);
    expect(Array.from(objects).every((object) => object.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(Array.from(objects).every((object) => object.querySelector('svg') !== null)).toBe(true);
  });

  it('gives each gradient an id of its own, even when the same kind shows twice', async () => {
    const root = await render();
    const ids = Array.from(root.querySelectorAll('svg [id]')).map((element) => element.id);
    expect(ids.length).toBeGreaterThan(5);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('points every fill and stroke to a gradient that exists in the page', async () => {
    const root = await render();
    const values = Array.from(root.querySelectorAll('svg [fill], svg [stroke]')).flatMap((element) => [
      element.getAttribute('fill'),
      element.getAttribute('stroke'),
    ]);
    const references = values.flatMap((value) => /^url\(#([^)]+)\)$/.exec(value ?? '')?.[1] ?? []);
    expect(references.length).toBeGreaterThan(5);
    expect(references.every((id) => root.querySelector(`[id="${id}"]`) !== null)).toBe(true);
  });

  it('takes the place, the size and the tempo from the placement', async () => {
    const root = await render();
    const host = root.querySelector<HTMLElement>('ckm-scenery-object');
    expect(host?.style.getPropertyValue('--ckm-scenery-left')).toBe('4%');
    expect(host?.style.getPropertyValue('--ckm-scenery-duration')).toBe('4.2s');
    expect(host?.style.getPropertyValue('--ckm-scenery-tilt-to')).toBe('6deg');
  });
});
