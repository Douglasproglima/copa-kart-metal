import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ckm-splash-crest-shade',
  template: '',
  styleUrl: './splash-crest-shade.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class SplashCrestShade {}
