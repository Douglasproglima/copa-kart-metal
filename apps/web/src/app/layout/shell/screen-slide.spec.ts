import type { ActivatedRouteSnapshot } from '@angular/router';
import { screenPathOf, slideDirection } from './screen-slide';

const route = (path: string | undefined, firstChild: ActivatedRouteSnapshot | null = null) =>
  ({ routeConfig: path === undefined ? null : { path }, firstChild }) as unknown as ActivatedRouteSnapshot;

describe('slideDirection', () => {
  it.each([
    ['inicio', 'classificacao'],
    ['classificacao', 'etapas'],
    ['inicio', 'regras'],
  ])('goes towards the end of the bar from %s to %s', (from, to) => {
    expect(slideDirection(from, to)).toBe(1);
  });

  it.each([
    ['classificacao', 'inicio'],
    ['regras', 'etapas'],
    ['regras', 'inicio'],
  ])('goes towards the start of the bar from %s to %s', (from, to) => {
    expect(slideDirection(from, to)).toBe(-1);
  });

  it('goes towards the end when one of the screens is not on the bar, as the first one', () => {
    expect(slideDirection(undefined, 'etapas')).toBe(1);
    expect(slideDirection('inicio', undefined)).toBe(1);
  });
});

describe('screenPathOf', () => {
  it('is the path of the deepest route', () => {
    expect(screenPathOf(route(undefined, route('etapas')))).toBe('etapas');
  });

  it('is the path of the route itself when it has no child', () => {
    expect(screenPathOf(route('regras'))).toBe('regras');
  });

  it('is undefined for a route with no path configured', () => {
    expect(screenPathOf(route(undefined))).toBeUndefined();
  });
});
