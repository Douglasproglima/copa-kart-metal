import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import type { podiumSteps } from '@copa-kart-metal/shared';
import { SplashTimer } from '../../layout/splash/splash-timer';
import { Fireworks } from './fireworks';

export interface PodiumView {
  readonly heading: string;
  readonly afterStageTitle: string | null;
  readonly champions: boolean;
  readonly steps: ReturnType<typeof podiumSteps>;
}

@Component({
  selector: 'ckm-podium-card',
  imports: [Fireworks],
  templateUrl: './podium-card.html',
  styleUrl: './podium-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PodiumCard {
  readonly podium = input.required<PodiumView>();

  protected readonly playing = inject(SplashTimer).minimumElapsed;
}
