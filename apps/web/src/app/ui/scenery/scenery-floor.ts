import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ckm-scenery-floor',
  template: '<i class="track" aria-hidden="true"></i>',
  styleUrl: './scenery-floor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SceneryFloor {}
