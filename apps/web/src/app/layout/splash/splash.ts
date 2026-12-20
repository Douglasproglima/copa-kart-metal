import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, output } from '@angular/core';
import { SceneryFloor } from '../../ui/scenery/scenery-floor';
import { SceneryKind, SceneryObject, SceneryPlacement } from '../../ui/scenery/scenery-object';
import { PrefersReducedMotion } from './prefers-reduced-motion';
import { SplashCrestShade } from './splash-crest-shade';
import { SplashFire } from './splash-fire';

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

interface SplashObject {
  readonly kind: SceneryKind;
  readonly placement: SceneryPlacement;
}

const SPLASH_OBJECTS: readonly SplashObject[] = [
  {
    kind: 'tire',
    placement: {
      left: '4%',
      top: '74%',
      size: '4.375rem',
      floorTop: '85%',
      duration: '4.2s',
      delay: '-1s',
      driftX: '0.375rem',
      driftY: '-0.875rem',
      tiltFrom: '-8deg',
      tiltTo: '6deg',
    },
  },
  {
    kind: 'helmet',
    placement: {
      left: '74%',
      top: '76%',
      size: '5.25rem',
      floorTop: '87%',
      duration: '3.8s',
      delay: '-2.2s',
      driftX: '-0.375rem',
      driftY: '-1rem',
      tiltFrom: '6deg',
      tiltTo: '-5deg',
    },
  },
  {
    kind: 'flag',
    placement: {
      left: '6%',
      top: '8%',
      size: '4.75rem',
      floorTop: '30%',
      duration: '5s',
      delay: '-0.6s',
      driftX: '0.5rem',
      driftY: '-0.75rem',
      tiltFrom: '-6deg',
      tiltTo: '4deg',
    },
  },
  {
    kind: 'trophy',
    placement: {
      left: '78%',
      top: '9%',
      size: '3.625rem',
      floorTop: '28%',
      duration: '4.6s',
      delay: '-3s',
      driftX: '-0.3125rem',
      driftY: '-0.875rem',
      tiltFrom: '5deg',
      tiltTo: '-4deg',
    },
  },
];

@Component({
  selector: 'ckm-splash',
  imports: [SceneryFloor, SceneryObject, SplashCrestShade, SplashFire],
  templateUrl: './splash.html',
  styleUrl: './splash.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Splash {
  readonly leaving = input(false);
  readonly gone = output();

  protected readonly sparks = SPARKS;
  protected readonly objects = SPLASH_OBJECTS;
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
