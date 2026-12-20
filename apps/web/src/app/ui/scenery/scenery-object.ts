import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type SceneryKind = 'tire' | 'helmet' | 'flag' | 'trophy';

export interface SceneryPlacement {
  readonly left: string;
  readonly top: string;
  readonly size: string;
  readonly floorTop: string;
  readonly duration: string;
  readonly delay: string;
  readonly driftX: string;
  readonly driftY: string;
  readonly tiltFrom: string;
  readonly tiltTo: string;
}

let nextInstance = 0;

@Component({
  selector: 'ckm-scenery-object',
  templateUrl: './scenery-object.html',
  styleUrl: './scenery-object.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--ckm-scenery-left]': 'placement().left',
    '[style.--ckm-scenery-top]': 'placement().top',
    '[style.--ckm-scenery-size]': 'placement().size',
    '[style.--ckm-scenery-floor-top]': 'placement().floorTop',
    '[style.--ckm-scenery-duration]': 'placement().duration',
    '[style.--ckm-scenery-delay]': 'placement().delay',
    '[style.--ckm-scenery-drift-x]': 'placement().driftX',
    '[style.--ckm-scenery-drift-y]': 'placement().driftY',
    '[style.--ckm-scenery-tilt-from]': 'placement().tiltFrom',
    '[style.--ckm-scenery-tilt-to]': 'placement().tiltTo',
  },
})
export class SceneryObject {
  readonly kind = input.required<SceneryKind>();
  readonly placement = input.required<SceneryPlacement>();

  private readonly instance = nextInstance++;

  protected idOf(part: string): string {
    return `scenery-${this.kind()}-${part}-${String(this.instance)}`;
  }

  protected urlOf(part: string): string {
    return `url(#${this.idOf(part)})`;
  }
}
