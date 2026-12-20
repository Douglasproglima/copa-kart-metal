import { ChangeDetectionStrategy, Component } from '@angular/core';

let nextInstance = 0;

interface Exhaust {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
}

interface Flame extends Exhaust {
  readonly core: boolean;
  readonly width: number;
  readonly height: number;
  readonly cycleSeconds: number;
  readonly delaySeconds: number;
}

interface FireSpark {
  readonly x: number;
  readonly y: number;
  readonly cycleSeconds: number;
  readonly delaySeconds: number;
  readonly drift: string;
}

const EXHAUSTS: readonly Exhaust[] = [
  { x: 3.2, y: 56.6, angle: -80 },
  { x: 5.8, y: 63.4, angle: -78 },
  { x: 96.8, y: 56.6, angle: 80 },
  { x: 94.2, y: 63.4, angle: 78 },
];

const OUTER_FLAME = { core: false, width: 9, height: 21, cycleSeconds: 0.7, delaySeconds: 0 };
const CORE_FLAME = { core: true, width: 5, height: 11, cycleSeconds: 0.52, delaySeconds: -0.25 };

export const FLAMES: readonly Flame[] = EXHAUSTS.flatMap((exhaust) => [
  { ...exhaust, ...OUTER_FLAME },
  { ...exhaust, ...CORE_FLAME },
]);

export const FIRE_SPARKS: readonly FireSpark[] = [
  { x: 4, y: 52, cycleSeconds: 1.6, delaySeconds: -0.4, drift: '-0.6rem' },
  { x: 6, y: 58, cycleSeconds: 1.9, delaySeconds: -1.1, drift: '-0.5rem' },
  { x: 96, y: 52, cycleSeconds: 1.7, delaySeconds: -1, drift: '0.6rem' },
  { x: 94, y: 58, cycleSeconds: 2, delaySeconds: -0.2, drift: '0.5rem' },
];

@Component({
  selector: 'ckm-crest-fire',
  templateUrl: './crest-fire.html',
  styleUrl: './crest-fire.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrestFire {
  private readonly instance = nextInstance++;

  protected readonly outerFlameId = `crest-flame-outer-${String(this.instance)}`;
  protected readonly coreFlameId = `crest-flame-core-${String(this.instance)}`;

  protected readonly flames = FLAMES;
  protected readonly sparks = FIRE_SPARKS;
}
