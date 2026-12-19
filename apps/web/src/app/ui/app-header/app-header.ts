import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ckm-app-header',
  templateUrl: './app-header.html',
  styleUrl: './app-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeader {
  readonly context = input<string | null>(null);
}
