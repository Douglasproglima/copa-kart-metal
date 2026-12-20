import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { SceneryFloor } from '../../ui/scenery/scenery-floor';
import { SceneryKind, SceneryObject, SceneryPlacement } from '../../ui/scenery/scenery-object';

interface HeroObject {
  readonly kind: SceneryKind;
  readonly placement: SceneryPlacement;
}

const HERO_OBJECTS: readonly HeroObject[] = [
  {
    kind: 'helmet',
    placement: {
      left: '6%',
      top: '14%',
      size: '4.625rem',
      floorTop: '62%',
      duration: '3.9s',
      delay: '-1.4s',
      driftX: '0.375rem',
      driftY: '-0.875rem',
      tiltFrom: '-6deg',
      tiltTo: '5deg',
    },
  },
  {
    kind: 'trophy',
    placement: {
      left: '40%',
      top: '6%',
      size: '4rem',
      floorTop: '50%',
      duration: '4.4s',
      delay: '-0.3s',
      driftX: '-0.25rem',
      driftY: '-0.75rem',
      tiltFrom: '-10deg',
      tiltTo: '8deg',
    },
  },
  {
    kind: 'flag',
    placement: {
      left: '70%',
      top: '16%',
      size: '5rem',
      floorTop: '64%',
      duration: '4.8s',
      delay: '-2.6s',
      driftX: '-0.375rem',
      driftY: '-0.875rem',
      tiltFrom: '5deg',
      tiltTo: '-4deg',
    },
  },
];

@Component({
  selector: 'ckm-inicio-hero',
  imports: [SceneryFloor, SceneryObject],
  templateUrl: './inicio-hero.html',
  styleUrl: './inicio-hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.hero--paused]': 'paused()',
    '[style.--ckm-scenery-play-state]': "paused() ? 'paused' : 'running'",
    '(document:visibilitychange)': 'followVisibility()',
  },
})
export class InicioHero {
  readonly title = input.required<string>();

  protected readonly objects = HERO_OBJECTS;
  protected readonly paused = signal(document.visibilityState === 'hidden');

  protected followVisibility(): void {
    this.paused.set(document.visibilityState === 'hidden');
  }
}
