import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, output } from '@angular/core';
import { PrefersReducedMotion } from './prefers-reduced-motion';

export const SPLASH_FADE_FALLBACK_MS = 1000;

const CREST_PATH = 'brand/brasao-abertura.webp';
const CREST_WIDTH = 766;
const CREST_HEIGHT = 915;

interface Spark {
  readonly x: string;
  readonly delay: string;
  readonly alternate: boolean;
}

const SPARKS: readonly Spark[] = [
  { x: '-0.29', delay: '0s', alternate: false },
  { x: '0.17', delay: '0.4s', alternate: true },
  { x: '-0.08', delay: '0.8s', alternate: false },
  { x: '0.29', delay: '1.2s', alternate: true },
  { x: '0', delay: '1.6s', alternate: false },
];

@Component({
  selector: 'ckm-splash',
  templateUrl: './splash.html',
  styleUrl: './splash.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Splash {
  readonly leaving = input(false);
  readonly gone = output();

  protected readonly sparks = SPARKS;
  protected readonly crestPath = CREST_PATH;
  protected readonly crestWidth = CREST_WIDTH;
  protected readonly crestHeight = CREST_HEIGHT;
  protected readonly crestRatio = CREST_WIDTH / CREST_HEIGHT;
  protected readonly crestMask = `url(${CREST_PATH})`;

  private readonly reducedMotion = inject(PrefersReducedMotion);
  private fallbackTimer: ReturnType<typeof setTimeout> | undefined;
  private announced = false;

  constructor() {
    effect(() => {
      if (this.leaving()) {
        this.startLeaving();
      }
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.fallbackTimer);
    });
  }

  protected onTransitionEnd(event: TransitionEvent): void {
    if (event.propertyName === 'opacity' && this.leaving()) {
      this.announceGone();
    }
  }

  private startLeaving(): void {
    if (this.reducedMotion.enabled) {
      this.announceGone();
      return;
    }
    this.fallbackTimer = setTimeout(() => {
      this.announceGone();
    }, SPLASH_FADE_FALLBACK_MS);
  }

  private announceGone(): void {
    if (this.announced) {
      return;
    }
    this.announced = true;
    clearTimeout(this.fallbackTimer);
    this.gone.emit();
  }
}
