import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ckm-regras',
  template: `<h1>Regras</h1>`,
  styles: `
    h1 {
      margin: 0;
      font-size: var(--ckm-font-size-2xl);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Regras {}
