import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  describeStageScore,
  formatStageDate,
  stageRanking,
  type StageScore,
  type StandingRowWithChange,
} from '@copa-kart-metal/shared';
import { ChampionshipStore } from '../../state/championship-store';
import { DiscardBadge } from '../../ui/discard-badge/discard-badge';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorState } from '../../ui/error-state/error-state';
import { RankingRow } from '../../ui/ranking-row/ranking-row';
import { panelElementId, SegmentedTabs, tabElementId, type TabOption } from '../../ui/segmented-tabs/segmented-tabs';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { WeightBadge } from '../../ui/weight-badge/weight-badge';
import { bonusLabels } from './bonus-labels';
import { StageRankingTab } from './stage-ranking-tab';

const TAB_IDS = { general: 'general', byStage: 'by-stage' } as const;

type ClassificationTab = (typeof TAB_IDS)[keyof typeof TAB_IDS];

const TABS: readonly (TabOption & { readonly id: ClassificationTab })[] = [
  { id: TAB_IDS.general, label: 'Geral' },
  { id: TAB_IDS.byStage, label: 'Por etapa' },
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
  protected readonly tabIds = TAB_IDS;
  protected readonly tabElementId = tabElementId;
  protected readonly panelElementId = panelElementId;
  protected readonly selectedTab = signal<ClassificationTab>(TAB_IDS.general);
  protected readonly expandedDriverId = signal<string | null>(null);
  protected readonly chosenStageNumber = signal<number | null>(null);

  protected readonly lastFinishedStage = this.store.lastFinishedStage;

  protected readonly standings = this.store.standingsWithChange;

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
    const stage = this.store.featuredStage()?.stage;
    return stage === undefined ? null : { ...stage, when: formatStageDate(stage.startsAt) };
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

  protected bonusesOfScore(score: StageScore): readonly string[] {
    return bonusLabels(score);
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
