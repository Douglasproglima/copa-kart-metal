import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  DISCARDED_STAGES_PER_DRIVER,
  FASTEST_LAP_BONUS,
  MINIMUM_FINISHED_STAGES_FOR_DISCARD,
  POLE_BONUS,
} from '@copa-kart-metal/shared';
import { ChampionshipStore } from '../../state/championship-store';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorReason, ErrorState } from '../../ui/error-state/error-state';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { WeightBadge } from '../../ui/weight-badge/weight-badge';
import { buildPointsTable, PointsTable } from './points-table';

const MAX_COLUMNS_IN_TABLE = 5;

type RulesView =
  | { readonly kind: 'loading' }
  | { readonly kind: 'error'; readonly reason: ErrorReason }
  | { readonly kind: 'empty' }
  | { readonly kind: 'table'; readonly table: PointsTable }
  | { readonly kind: 'lists'; readonly table: PointsTable };

function discardedStagesText(count: number): string {
  return count === 1 ? 'a pior etapa' : `as ${String(count)} piores etapas`;
}

@Component({
  selector: 'ckm-regras',
  imports: [EmptyState, ErrorState, Skeleton, WeightBadge],
  templateUrl: './regras.html',
  styleUrl: './regras.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Regras {
  private readonly store = inject(ChampionshipStore);

  protected readonly poleBonus = POLE_BONUS;
  protected readonly fastestLapBonus = FASTEST_LAP_BONUS;
  protected readonly minimumFinishedStages = MINIMUM_FINISHED_STAGES_FOR_DISCARD;
  protected readonly discardedStages = discardedStagesText(DISCARDED_STAGES_PER_DRIVER);

  protected readonly view = computed<RulesView>(() => {
    const state = this.store.state();
    if (state.status === 'loading') {
      return { kind: 'loading' };
    }
    if (state.status === 'error') {
      return { kind: 'error', reason: state.error === 'paused' ? 'paused' : 'unknown' };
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
