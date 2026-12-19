import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatStageDate } from '@copa-kart-metal/shared';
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

interface StageLike {
  readonly stageNumber: number;
  readonly title: string;
  readonly startsAt: Date | null;
  readonly location: string | null;
  readonly weightTenths: number;
  readonly isFinal: boolean;
  readonly status: StageCardView['status'];
}

export function toStageCardView(
  stage: StageLike,
  situation: { readonly isNext: boolean; readonly winnerNickname: string | null },
): StageCardView {
  return {
    number: stage.stageNumber,
    title: stage.title,
    startsAt: stage.startsAt,
    location: stage.location,
    weightTenths: stage.weightTenths,
    isFinal: stage.isFinal,
    status: stage.status,
    isNext: situation.isNext,
    winnerNickname: situation.winnerNickname,
  };
}

@Component({
  selector: 'ckm-stage-card',
  imports: [WeightBadge],
  templateUrl: './stage-card.html',
  styleUrl: './stage-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StageCard {
  readonly stage = input.required<StageCardView>();
  readonly headingLevel = input(3);

  protected readonly highlighted = computed(() => this.stage().isNext || this.stage().isFinal);
  protected readonly startText = computed(() => {
    const startsAt = this.stage().startsAt;
    return startsAt === null ? 'Data a definir' : formatStageDate(startsAt);
  });
  protected readonly statusText = computed(() => {
    const { status, winnerNickname, isNext } = this.stage();
    if (status === 'cancelled') {
      return 'Cancelada';
    }
    if (status === 'finished') {
      return winnerNickname === null ? 'Concluída' : `Vencedor: ${winnerNickname}`;
    }
    return isNext ? 'Próxima corrida' : 'Em breve';
  });
}
