import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

@Injectable({ providedIn: 'root' })
export class PrefersReducedMotion {
  private readonly view = inject(DOCUMENT).defaultView;

  readonly enabled: boolean = this.view?.matchMedia(REDUCED_MOTION_QUERY).matches ?? false;
}
