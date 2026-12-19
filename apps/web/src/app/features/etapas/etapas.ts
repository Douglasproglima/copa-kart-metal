import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ckm-etapas',
  template: `<h1>Etapas</h1>`,
  styles: `
    h1 {
      margin: 0;
      font-size: var(--ckm-font-size-2xl);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Etapas {}
