import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatStageDate } from '@copa-kart-metal/shared';
import { ChampionshipStore } from '../../state/championship-store';
import { Countdown } from '../../ui/countdown/countdown';
import { DiscardBadge } from '../../ui/discard-badge/discard-badge';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorState } from '../../ui/error-state/error-state';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { WeightBadge } from '../../ui/weight-badge/weight-badge';

export function stageHeading(stage: { readonly stageNumber: number; readonly title: string }): string {
  const numbered = `Etapa ${String(stage.stageNumber)}`;
  return stage.title.trim() === numbered ? numbered : `${numbered} · ${stage.title}`;
}

@Component({
  selector: 'ckm-inicio',
  imports: [Countdown, DiscardBadge, EmptyState, ErrorState, RouterLink, Skeleton, WeightBadge],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Inicio {
  protected readonly store = inject(ChampionshipStore);

  protected readonly stages = computed(() => {
    const state = this.store.state();
    return state.status === 'ready' ? state.snapshot.stages : [];
  });

  protected readonly featured = computed(() => {
    const stage = this.store.nextStage() ?? this.stages().find((candidate) => candidate.status === 'upcoming');
    if (stage === undefined) {
      return null;
    }
    return {
      heading: stageHeading(stage),
      location: stage.location,
      weightTenths: stage.weightTenths,
      isFinal: stage.isFinal,
      startsAt: stage.startsAt,
      when: stage.startsAt === null ? null : formatStageDate(stage.startsAt),
    };
  });

  protected readonly discardActive = computed(() => this.store.standings()?.discardActive ?? false);

  constructor() {
    this.store.ensureLoaded();
  }
}
