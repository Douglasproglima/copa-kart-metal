import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  describeStageScore,
  FASTEST_LAP_BONUS,
  formatStageDate,
  POLE_BONUS,
  stageRanking,
  standingsWithChange,
  type StageRankingRow,
  type StageScore,
  type StandingRowWithChange,
  type StandingsInput,
} from '@copa-kart-metal/shared';
import { ChampionshipStore } from '../../state/championship-store';
import { DiscardBadge } from '../../ui/discard-badge/discard-badge';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorState } from '../../ui/error-state/error-state';
import { RankingRow } from '../../ui/ranking-row/ranking-row';
import { SegmentedTabs, type TabOption } from '../../ui/segmented-tabs/segmented-tabs';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { WeightBadge } from '../../ui/weight-badge/weight-badge';

type ClassificationTab = 'general' | 'by-stage';

const TABS: readonly TabOption[] = [
  { id: 'general', label: 'Geral' },
  { id: 'by-stage', label: 'Por etapa' },
];

const PODIUM_PLACES = ['gold', 'silver', 'bronze'] as const;
const WITHOUT_DATE = 'Data a definir';

const POLE_LABEL = `Pole +${String(POLE_BONUS)}`;
const FASTEST_LAP_LABEL = `Volta mais rápida +${String(FASTEST_LAP_BONUS)}`;

function lastFinishedStageNumber(input: StandingsInput): number | null {
  const numbers = input.stages.filter((stage) => stage.status === 'finished').map((stage) => stage.number);
  return numbers.length === 0 ? null : Math.max(...numbers);
}

function bonusLabels(row: StageRankingRow): readonly string[] {
  return [...(row.pole ? [POLE_LABEL] : []), ...(row.fastestLap ? [FASTEST_LAP_LABEL] : [])];
}

@Component({
  selector: 'ckm-classificacao',
  imports: [DiscardBadge, EmptyState, ErrorState, RankingRow, SegmentedTabs, Skeleton, WeightBadge],
  templateUrl: './classificacao.html',
  styleUrl: './classificacao.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Classificacao {
  protected readonly store = inject(ChampionshipStore);
  protected readonly tabs = TABS;
  protected readonly poleLabel = POLE_LABEL;
  protected readonly fastestLapLabel = FASTEST_LAP_LABEL;
  protected readonly selectedTab = signal<string>('general');
  protected readonly expandedDriverId = signal<string | null>(null);
  protected readonly chosenStageNumber = signal<number | null>(null);

  protected readonly input = this.store.standingsInput;
  protected readonly lastFinished = computed(() => {
    const input = this.input();
    return input === null ? null : lastFinishedStageNumber(input);
  });

  protected readonly standings = computed(() => {
    const input = this.input();
    return this.lastFinished() === null || input === null ? null : standingsWithChange(input);
  });

  protected readonly latestBonuses = computed(() => {
    const input = this.input();
    const stageNumber = this.lastFinished();
    if (input === null || stageNumber === null) {
      return new Map<string, readonly string[]>();
    }
    return new Map(stageRanking(input, stageNumber).map((row) => [row.driverId, bonusLabels(row)]));
  });

  protected readonly finishedStages = computed(() => {
    const state = this.store.state();
    if (state.status !== 'ready') {
      return [];
    }
    return state.snapshot.stages.filter((stage) => stage.status === 'finished');
  });

  protected readonly stageNumber = computed(() => this.chosenStageNumber() ?? this.lastFinished());

  protected readonly stageRows = computed(() => {
    const input = this.input();
    const stageNumber = this.stageNumber();
    return input === null || stageNumber === null ? [] : stageRanking(input, stageNumber);
  });

  protected readonly lastFinishedStage = computed(() => {
    const number = this.lastFinished();
    return this.finishedStages().find((stage) => stage.stageNumber === number) ?? null;
  });

  protected readonly nextStage = computed(() => {
    const state = this.store.state();
    const upcoming =
      state.status === 'ready' ? state.snapshot.stages.find((stage) => stage.status === 'upcoming') : undefined;
    const stage = this.store.nextStage() ?? upcoming;
    if (stage === undefined) {
      return null;
    }
    return { ...stage, when: stage.startsAt ? formatStageDate(stage.startsAt) : WITHOUT_DATE };
  });

  constructor() {
    this.store.ensureLoaded();
  }

  protected bonusesOf(row: StandingRowWithChange): readonly string[] {
    return this.latestBonuses().get(row.driverId) ?? [];
  }

  protected stageLine(score: StageScore): string {
    return describeStageScore(score);
  }

  protected podiumClass(position: number | null): string {
    const place = position === null ? undefined : PODIUM_PLACES.at(position - 1);
    return place === undefined ? '' : `stage-row__position--${place}`;
  }

  protected toggle(driverId: string): void {
    this.expandedDriverId.update((current) => (current === driverId ? null : driverId));
  }

  protected chooseStage(value: string): void {
    this.chosenStageNumber.set(Number(value));
  }

  protected isTab(tab: ClassificationTab): boolean {
    return this.selectedTab() === tab;
  }
}
