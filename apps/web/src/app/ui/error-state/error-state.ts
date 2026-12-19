import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Button } from '../button/button';

export type ErrorReason = 'paused' | 'unknown';

const messages: Record<ErrorReason, { heading: string; text: string }> = {
  paused: {
    heading: 'O servidor está dormindo',
    text: 'O servidor do campeonato descansa quando fica uns dias sem visita. Tente de novo em instantes.',
  },
  unknown: {
    heading: 'Não deu para carregar',
    text: 'Confira a conexão e tente de novo em instantes.',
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
  readonly reason = input<ErrorReason>('unknown');
  readonly retry = output();
  protected readonly message = computed(() => messages[this.reason()]);
}
