import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { SplashTimer } from '../../layout/splash/splash-timer';
import { CREST_HEIGHT, CREST_PATH, CREST_RATIO, CREST_WIDTH } from '../../ui/scenery/crest';
import { CrestFire } from '../../ui/scenery/crest-fire';
import { CrestShade } from '../../ui/scenery/crest-shade';
import { SceneryFloor } from '../../ui/scenery/scenery-floor';

@Component({
  selector: 'ckm-inicio-hero',
  imports: [CrestFire, CrestShade, SceneryFloor],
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

  protected readonly crestPath = CREST_PATH;
  protected readonly crestWidth = CREST_WIDTH;
  protected readonly crestHeight = CREST_HEIGHT;
  protected readonly crestRatio = CREST_RATIO;
  protected readonly fireLit = inject(SplashTimer).minimumElapsed;
  protected readonly paused = signal(document.visibilityState === 'hidden');

  protected followVisibility(): void {
    this.paused.set(document.visibilityState === 'hidden');
  }
}
