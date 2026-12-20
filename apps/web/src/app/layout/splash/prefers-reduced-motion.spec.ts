import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { PrefersReducedMotion } from './prefers-reduced-motion';

describe('PrefersReducedMotion', () => {
  function enabledWhenMatches(matches: boolean): boolean {
    const view = { matchMedia: vi.fn(() => ({ matches })) };
    TestBed.configureTestingModule({ providers: [{ provide: DOCUMENT, useValue: { defaultView: view } }] });
    const enabled = TestBed.inject(PrefersReducedMotion).enabled;
    expect(view.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
    return enabled;
  }

  it('is on when the system asks for less motion', () => {
    expect(enabledWhenMatches(true)).toBe(true);
  });

  it('is off when the system does not', () => {
    expect(enabledWhenMatches(false)).toBe(false);
  });
});
