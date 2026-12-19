import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { WeightBadge } from '../weight-badge/weight-badge';

export interface StageCardView {
  readonly number: number;
  readonly title: string;
  readonly startsAt: Date | null;
  readonly location: string | null;
  readonly weightTenths: number;
  readonly isFinal: boolean;
  readonly status: 'upcoming' | 'finished' | 'cancelled';
  readonly isNext: boolean;
  readonly winnerNickname: string | null;
}

const startFormat = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
});

@Component({
  selector: 'ckm-stage-card',
  imports: [WeightBadge],
  templateUrl: './stage-card.html',
  styleUrl: './stage-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StageCard {
  readonly stage = input.required<StageCardView>();

  protected readonly highlighted = computed(() => this.stage().isNext || this.stage().isFinal);
  protected readonly startText = computed(() => {
    const startsAt = this.stage().startsAt;
    return startsAt === null ? 'Data a definir' : startFormat.format(startsAt);
  });
  protected readonly statusText = computed(() => {
    const { status, winnerNickname, isNext } = this.stage();
    if (status === 'cancelled') {
      return 'Cancelada';
    }
    if (status === 'finished') {
      return winnerNickname === null ? 'Concluída' : `Vencedor: ${winnerNickname}`;
    }
    return isNext ? 'Próxima etapa' : 'Em breve';
  });
}
