import { ChangeDetectionStrategy, Component } from '@angular/core';

interface Burst {
  readonly left: string;
  readonly top: string;
  readonly delayMilliseconds: number;
}

interface Particle {
  readonly angle: string;
  readonly distance: string;
  readonly color: number;
}

export const FIREWORKS_START_MILLISECONDS = 500;
export const FIREWORKS_PARTICLE_MILLISECONDS = 800;
export const BURSTS: readonly Burst[] = [
  { left: '50%', top: '4.5rem', delayMilliseconds: 0 },
  { left: '24%', top: '5.5rem', delayMilliseconds: 600 },
  { left: '76%', top: '5rem', delayMilliseconds: 1200 },
];

const PARTICLES_PER_BURST = 18;
const DEGREES_BETWEEN_PARTICLES = 20;
const SHORTEST_REACH_REM = 2.875;
const REACH_STEP_REM = 0.875;
const REACH_STEPS = 3;
const COLORS = 4;

export const FIREWORKS_END_MILLISECONDS =
  FIREWORKS_START_MILLISECONDS +
  Math.max(...BURSTS.map((burst) => burst.delayMilliseconds)) +
  FIREWORKS_PARTICLE_MILLISECONDS;

function particlesOf(burst: Burst): readonly Particle[] {
  return Array.from({ length: PARTICLES_PER_BURST }, (_, index) => ({
    angle: `${String(index * DEGREES_BETWEEN_PARTICLES + (burst.delayMilliseconds % 7))}deg`,
    distance: `${String(SHORTEST_REACH_REM + (index % REACH_STEPS) * REACH_STEP_REM)}rem`,
    color: index % COLORS,
  }));
}

@Component({
  selector: 'ckm-fireworks',
  templateUrl: './fireworks.html',
  styleUrl: './fireworks.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class Fireworks {
  protected readonly bursts = BURSTS.map((burst) => ({ ...burst, particles: particlesOf(burst) }));
  protected readonly startMilliseconds = FIREWORKS_START_MILLISECONDS;
  protected readonly particleMilliseconds = FIREWORKS_PARTICLE_MILLISECONDS;
}
