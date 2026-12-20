import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Button } from '../button/button';

export type ErrorReason = 'network' | 'server' | 'paused' | 'invalid-data';

const messages: Record<ErrorReason, { heading: string; text: string }> = {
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
  readonly reason = input.required<ErrorReason>();
  readonly retry = output();
  protected readonly message = computed(() => messages[this.reason()]);
}
