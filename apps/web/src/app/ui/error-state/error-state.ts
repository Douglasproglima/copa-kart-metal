import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { LoadError } from '@copa-kart-metal/shared';
import { Button } from '../button/button';

const messagesByReason: Record<LoadError, { heading: string; text: string }> = {
  paused: {
    heading: 'Os dados do campeonato estão fora do ar agora.',
    text: 'Tente de novo mais tarde.',
  },
  network: {
    heading: 'Sem internet.',
    text: 'Confira a conexão e toque em Tentar de novo.',
  },
  server: {
    heading: 'O sistema do campeonato não respondeu.',
    text: 'Tente de novo em alguns minutos.',
  },
  'invalid-data': {
    heading: 'Os dados do campeonato têm um erro.',
    text: 'Avise o organizador da Copa para corrigir.',
  },
};

@Component({
  selector: 'ckm-error-state',
  imports: [Button],
  templateUrl: './error-state.html',
  styleUrl: './error-state.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorState {
  readonly reason = input.required<LoadError>();
  readonly retry = output();
  protected readonly message = computed(() => messagesByReason[this.reason()]);
}
