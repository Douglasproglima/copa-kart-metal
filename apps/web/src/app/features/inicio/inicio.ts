import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isChampionshipOver, podiumSteps } from '@copa-kart-metal/shared';
import { APP_TITLE } from '../../layout/page-title.strategy';
import { ChampionshipStore } from '../../state/championship-store';
import { confirmedDriversOf } from '../../state/confirmed-drivers';
import { Countdown } from '../../ui/countdown/countdown';
import { DiscardBadge } from '../../ui/discard-badge/discard-badge';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorState } from '../../ui/error-state/error-state';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { StageCard, toStageCardView } from '../../ui/stage-card/stage-card';
import { InicioHero } from './inicio-hero';
import { PodiumCard } from './podium-card';

const PODIUM_HEADING = 'Pódio até agora';
const CHAMPIONS_HEADING = 'Campeões do campeonato';

@Component({
  selector: 'ckm-inicio',
  imports: [Countdown, DiscardBadge, EmptyState, ErrorState, InicioHero, PodiumCard, RouterLink, Skeleton, StageCard],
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
    const featured = this.store.featuredStage();
    if (featured === null) {
      return null;
    }
    const { stage, isNext } = featured;
    const state = this.store.state();
    const confirmed = state.status === 'ready' ? confirmedDriversOf(stage.id, state.snapshot) : null;
    return {
      card: toStageCardView(stage, { isNext, winnerName: null, confirmed }),
      startsAt: stage.startsAt,
    };
  });

  protected readonly podium = computed(() => {
    const lastFinished = this.store.lastFinishedStage();
    const rows = this.store.standings()?.rows ?? [];
    if (lastFinished === null || rows.length === 0) {
      return null;
    }
    const over = isChampionshipOver(this.stages());
    return {
      champions: over,
      heading: over ? CHAMPIONS_HEADING : PODIUM_HEADING,
      afterStageTitle: over ? null : lastFinished.title,
      steps: podiumSteps(rows),
    };
  });

  protected readonly discardActive = computed(() => this.store.standings()?.discardActive ?? false);

  constructor() {
    this.store.ensureLoaded();
  }
}
