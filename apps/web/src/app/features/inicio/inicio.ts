import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ckm-inicio',
  template: `
    <section class="ckm-steel-card intro">
      <h1>O campeonato dos amigos do Metal</h1>
      <p>Aqui você acompanha as etapas do campeonato de kart, o resultado de cada uma e a classificação dos pilotos.</p>
    </section>
  `,
  styles: `
    .intro {
      padding: var(--ckm-space-4);
    }
    h1 {
      margin: 0 0 var(--ckm-space-3);
      font-size: var(--ckm-font-size-2xl);
    }
    p {
      margin: 0;
      color: var(--ckm-text-secondary);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Inicio {}
