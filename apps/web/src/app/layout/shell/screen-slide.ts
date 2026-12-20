import type { ActivatedRouteSnapshot } from '@angular/router';

const SCREEN_ORDER = ['inicio', 'classificacao', 'etapas', 'regras'];
const TOWARDS_THE_END = 1;
const TOWARDS_THE_START = -1;

export function slideDirection(fromPath: string | undefined, toPath: string | undefined): 1 | -1 {
  const from = SCREEN_ORDER.indexOf(fromPath ?? '');
  const to = SCREEN_ORDER.indexOf(toPath ?? '');
  const bothOnTheBar = from !== -1 && to !== -1;
  return bothOnTheBar && to < from ? TOWARDS_THE_START : TOWARDS_THE_END;
}

export function screenPathOf(snapshot: ActivatedRouteSnapshot): string | undefined {
  const child = snapshot.firstChild;
  return child === null ? snapshot.routeConfig?.path : screenPathOf(child);
}
