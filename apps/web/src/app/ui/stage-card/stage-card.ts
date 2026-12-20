import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import {
  choosePlural,
  formatListUpdatedAt,
  formatStageDate,
  type ConfirmedDrivers,
  type StageStatus,
} from '@copa-kart-metal/shared';
import { WeightBadge } from '../weight-badge/weight-badge';

export interface StageCardView {
  readonly number: number;
  readonly startsAt: Date | null;
  readonly location: string | null;
  readonly weightTenths: number;
  readonly isFinal: boolean;
  readonly status: StageStatus;
  readonly isNext: boolean;
  readonly winnerName: string | null;
  readonly confirmed: ConfirmedDrivers | null;
}

interface StageLike {
  readonly stageNumber: number;
  readonly startsAt: Date | null;
  readonly location: string | null;
  readonly weightTenths: number;
  readonly isFinal: boolean;
  readonly status: StageStatus;
}

export function toStageCardView(
  stage: StageLike,
  situation: {
    readonly isNext: boolean;
    readonly winnerName: string | null;
    readonly confirmed?: ConfirmedDrivers | null;
  },
): StageCardView {
  return {
    number: stage.stageNumber,
    startsAt: stage.startsAt,
    location: stage.location,
    weightTenths: stage.weightTenths,
    isFinal: stage.isFinal,
    status: stage.status,
    isNext: situation.isNext,
    winnerName: situation.winnerName,
    confirmed: situation.confirmed ?? null,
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

  protected readonly titleWord = computed(() => (this.stage().isFinal ? 'Final' : 'Etapa'));
  protected readonly accessibleTitle = computed(() => {
    const { isFinal, number } = this.stage();
    return isFinal ? `Final, etapa ${String(number)}` : `Etapa ${String(number)}`;
  });
  protected readonly listOpen = signal(false);
  protected readonly confirmedCount = computed(() => this.stage().confirmed?.names.length ?? 0);
  protected readonly confirmedLabel = computed(() =>
    choosePlural(this.confirmedCount(), 'piloto confirmado', 'pilotos confirmados'),
  );
  protected readonly confirmedListId = computed(() => `confirmed-list-${String(this.stage().number)}`);
  protected readonly confirmedUpdatedAt = computed(() => {
    const confirmed = this.stage().confirmed;
    return confirmed === null ? '' : formatListUpdatedAt(confirmed.updatedAt);
  });
  protected toggleList(): void {
    this.listOpen.update((open) => !open);
  }

  protected readonly startText = computed(() => formatStageDate(this.stage().startsAt));
  protected readonly statusText = computed(() => {
    const { status, winnerName, isNext } = this.stage();
    if (status === 'cancelled') {
      return 'Cancelada';
    }
    if (status === 'finished') {
      return winnerName === null ? 'Concluída' : `Vencedor: ${winnerName}`;
    }
    return isNext ? 'Próxima corrida' : 'Em breve';
  });
}
