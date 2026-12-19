import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { Button } from '../button/button';

@Component({
  selector: 'ckm-update-banner',
  imports: [Button],
  templateUrl: './update-banner.html',
  styleUrl: './update-banner.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdateBanner {
  readonly refresh = output();
}
