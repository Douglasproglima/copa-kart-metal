import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  describeStageScore,
  formatStageDate,
  stageRanking,
  standingsWithChange,
  type StageScore,
  type StandingRowWithChange,
} from '@copa-kart-metal/shared';
import { ChampionshipStore } from '../../state/championship-store';
import { DiscardBadge } from '../../ui/discard-badge/discard-badge';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorState } from '../../ui/error-state/error-state';
import { RankingRow } from '../../ui/ranking-row/ranking-row';
import { SegmentedTabs, type TabOption } from '../../ui/segmented-tabs/segmented-tabs';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { WeightBadge } from '../../ui/weight-badge/weight-badge';
import { bonusLabels, FASTEST_LAP_LABEL, POLE_LABEL } from './bonus-labels';
import { StageRankingTab } from './stage-ranking-tab';

type ClassificationTab = 'general' | 'by-stage';

const TABS: readonly (TabOption & { readonly id: ClassificationTab })[] = [
  { id: 'general', label: 'Geral' },
  { id: 'by-stage', label: 'Por etapa' },
];

function isClassificationTab(value: string): value is ClassificationTab {
  return TABS.some((tab) => tab.id === value);
}

@Component({
  selector: 'ckm-classificacao',
  imports: [DiscardBadge, EmptyState, ErrorState, RankingRow, SegmentedTabs, Skeleton, StageRankingTab, WeightBadge],
  templateUrl: './classificacao.html',
  styleUrl: './classificacao.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Classificacao {
  protected readonly store = inject(ChampionshipStore);
  protected readonly tabs = TABS;
  protected readonly poleLabel = POLE_LABEL;
  protected readonly fastestLapLabel = FASTEST_LAP_LABEL;
  protected readonly selectedTab = signal<ClassificationTab>('general');
  protected readonly expandedDriverId = signal<string | null>(null);
  protected readonly chosenStageNumber = signal<number | null>(null);

  protected readonly lastFinishedStage = this.store.lastFinishedStage;

  protected readonly standings = computed(() => {
    const input = this.store.standingsInput();
    return this.lastFinishedStage() === null || input === null ? null : standingsWithChange(input);
  });

  protected readonly latestBonuses = computed(() => {
    const input = this.store.standingsInput();
    const lastFinished = this.lastFinishedStage();
    if (input === null || lastFinished === null) {
      return new Map<string, readonly string[]>();
    }
    return new Map(stageRanking(input, lastFinished.stageNumber).map((row) => [row.driverId, bonusLabels(row)]));
  });

  protected readonly finishedStages = computed(() => {
    const state = this.store.state();
    return state.status === 'ready' ? state.snapshot.stages.filter((stage) => stage.status === 'finished') : [];
  });

  protected readonly shownStageNumber = computed(
    () => this.chosenStageNumber() ?? this.lastFinishedStage()?.stageNumber ?? null,
  );

  protected readonly stageRows = computed(() => {
    const input = this.store.standingsInput();
    const stageNumber = this.shownStageNumber();
    return input === null || stageNumber === null ? [] : stageRanking(input, stageNumber);
  });

  protected readonly nextRace = computed(() => {
    const stage = this.store.nextStage() ?? this.store.undatedStage();
    return stage === null ? null : { ...stage, when: formatStageDate(stage.startsAt) };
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

  protected toggle(driverId: string): void {
    this.expandedDriverId.update((current) => (current === driverId ? null : driverId));
  }

  protected chooseTab(value: string): void {
    if (isClassificationTab(value)) {
      this.selectedTab.set(value);
    }
  }

  protected chooseStage(stageNumber: number): void {
    this.chosenStageNumber.set(stageNumber);
  }

  protected isTab(tab: ClassificationTab): boolean {
    return this.selectedTab() === tab;
  }
}
