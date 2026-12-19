import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../button/button';

export type InstallPlatform = 'android' | 'ios';

@Component({
  selector: 'ckm-install-prompt',
  imports: [Button],
  templateUrl: './install-prompt.html',
  styleUrl: './install-prompt.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstallPrompt {
  readonly platform = input.required<InstallPlatform>();
  readonly install = output();
  readonly dismiss = output();
}
