import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { PrefersReducedMotion } from './prefers-reduced-motion';

export const SPLASH_MINIMUM_DURATION_MS = 4000;

@Injectable({ providedIn: 'root' })
export class SplashTimer {
  private readonly elapsed = signal(false);

  readonly minimumElapsed = this.elapsed.asReadonly();

  constructor() {
    if (inject(PrefersReducedMotion).enabled) {
      this.elapsed.set(true);
      return;
    }
    const timer = setTimeout(() => {
      this.elapsed.set(true);
    }, SPLASH_MINIMUM_DURATION_MS);
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(timer);
    });
  }
}
