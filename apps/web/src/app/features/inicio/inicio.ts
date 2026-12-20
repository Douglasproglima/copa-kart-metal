import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_TITLE } from '../../layout/page-title.strategy';
import { ChampionshipStore } from '../../state/championship-store';
import { confirmedDriversOf } from '../../state/confirmed-drivers';
import { Countdown } from '../../ui/countdown/countdown';
import { DiscardBadge } from '../../ui/discard-badge/discard-badge';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorState } from '../../ui/error-state/error-state';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { StageCard, toStageCardView } from '../../ui/stage-card/stage-card';

const PODIUM_SIZE = 3;
const PODIUM_HEADING = 'Pódio até agora';
const CHAMPIONS_HEADING = 'Campeões do campeonato';

@Component({
  selector: 'ckm-inicio',
  imports: [Countdown, DiscardBadge, EmptyState, ErrorState, RouterLink, Skeleton, StageCard],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Inicio {
  protected readonly store = inject(ChampionshipStore);

  protected readonly title = computed(() => {
    const state = this.store.state();
    return state.status === 'ready' && state.snapshot.championship !== null
      ? state.snapshot.championship.name
      : APP_TITLE;
  });

  protected readonly stages = computed(() => {
    const state = this.store.state();
    return state.status === 'ready' ? state.snapshot.stages : [];
  });

  protected readonly featured = computed(() => {
    const stage = this.store.nextStage() ?? this.stages().find((candidate) => candidate.status === 'upcoming');
    if (stage === undefined) {
      return null;
    }
    const state = this.store.state();
    const confirmed = state.status === 'ready' ? confirmedDriversOf(stage.id, state.snapshot) : null;
    return {
      card: toStageCardView(stage, { isNext: true, winnerName: null, confirmed }),
      startsAt: stage.startsAt,
    };
  });

  protected readonly podium = computed(() => {
    const finishedStages = this.stages().filter((stage) => stage.status === 'finished');
    const rows = this.store.standings()?.rows ?? [];
    const lastFinished = finishedStages.reduce<(typeof finishedStages)[number] | null>(
      (latest, stage) => (latest === null || stage.stageNumber > latest.stageNumber ? stage : latest),
      null,
    );
    if (lastFinished === null || rows.length === 0) {
      return null;
    }
    const finalFinished = finishedStages.some((stage) => stage.isFinal);
    return {
      heading: finalFinished ? CHAMPIONS_HEADING : PODIUM_HEADING,
      afterStageTitle: finalFinished ? null : lastFinished.title,
      steps: rows.slice(0, PODIUM_SIZE),
    };
  });

  protected readonly discardActive = computed(() => this.store.standings()?.discardActive ?? false);

  constructor() {
    this.store.ensureLoaded();
  }
}
