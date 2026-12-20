import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  choosePlural,
  describeDiscardedStages,
  FASTEST_LAP_BONUS,
  type LoadError,
  MINIMUM_BASE_POINTS,
  MINIMUM_FINISHED_STAGES_FOR_DISCARD,
  POLE_BONUS,
} from '@copa-kart-metal/shared';
import { ChampionshipStore } from '../../state/championship-store';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorState } from '../../ui/error-state/error-state';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { WeightBadge } from '../../ui/weight-badge/weight-badge';
import { buildPointsTable, PointsTable } from './points-table';

const MAX_COLUMNS_IN_TABLE = 5;

function countOf(count: number, singular: string, plural: string): string {
  return `${String(count)} ${choosePlural(count, singular, plural)}`;
}

type RulesView =
  | { readonly kind: 'loading' }
  | { readonly kind: 'error'; readonly reason: LoadError }
  | { readonly kind: 'empty' }
  | { readonly kind: 'table'; readonly table: PointsTable }
  | { readonly kind: 'lists'; readonly table: PointsTable };

@Component({
  selector: 'ckm-regras',
  imports: [EmptyState, ErrorState, Skeleton, WeightBadge],
  templateUrl: './regras.html',
  styleUrl: './regras.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Regras {
  private readonly store = inject(ChampionshipStore);

  protected readonly poleBonus = countOf(POLE_BONUS, 'ponto', 'pontos');
  protected readonly fastestLapBonus = countOf(FASTEST_LAP_BONUS, 'ponto', 'pontos');
  protected readonly minimumBasePoints = countOf(MINIMUM_BASE_POINTS, 'ponto', 'pontos');
  protected readonly minimumFinishedStages = countOf(
    MINIMUM_FINISHED_STAGES_FOR_DISCARD,
    'etapa feita',
    'etapas feitas',
  );
  protected readonly discardedStages = describeDiscardedStages();

  protected readonly view = computed<RulesView>(() => {
    const state = this.store.state();
    if (state.status === 'loading') {
      return { kind: 'loading' };
    }
    if (state.status === 'error') {
      return { kind: 'error', reason: state.error };
    }
    const { championship, stages, drivers } = state.snapshot;
    if (championship === null) {
      return { kind: 'empty' };
    }
    const table = buildPointsTable(stages, drivers.length);
    return { kind: table.columns.length <= MAX_COLUMNS_IN_TABLE ? 'table' : 'lists', table };
  });

  protected retry(): void {
    this.store.load();
  }
}
