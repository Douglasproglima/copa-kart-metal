import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ckm-crest-shade',
  template: '',
  styleUrl: './crest-shade.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class CrestShade {}
