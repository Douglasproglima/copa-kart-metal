import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Button } from '../button/button';

export type ErrorReason = 'paused' | 'unknown';

const messages: Record<ErrorReason, { heading: string; text: string }> = {
  paused: {
    heading: 'Os dados do campeonato estão fora do ar agora.',
    text: 'Tente de novo mais tarde.',
  },
  unknown: {
    heading: 'Não deu para carregar',
    text: 'Veja se a internet do celular está ligada e toque em Tentar de novo.',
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
