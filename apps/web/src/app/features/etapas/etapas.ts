import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import type { LoadError } from '@copa-kart-metal/shared';
import { ChampionshipStore } from '../../state/championship-store';
import { EmptyState } from '../../ui/empty-state/empty-state';
import { ErrorState } from '../../ui/error-state/error-state';
import { Skeleton } from '../../ui/skeleton/skeleton';
import { StageCard, StageCardView } from '../../ui/stage-card/stage-card';
import { toStageCards } from './stage-cards';

type StagesView =
  | { readonly kind: 'loading' }
  | { readonly kind: 'error'; readonly reason: LoadError }
  | { readonly kind: 'no-championship' }
  | { readonly kind: 'no-stages' }
  | { readonly kind: 'stages'; readonly cards: readonly StageCardView[] };

@Component({
  selector: 'ckm-etapas',
  imports: [EmptyState, ErrorState, Skeleton, StageCard],
  templateUrl: './etapas.html',
  styleUrl: './etapas.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Etapas {
  private readonly store = inject(ChampionshipStore);

  protected readonly view = computed<StagesView>(() => {
    const state = this.store.state();
    if (state.status === 'loading') {
      return { kind: 'loading' };
    }
    if (state.status === 'error') {
      return { kind: 'error', reason: state.error };
    }
    if (state.snapshot.championship === null) {
      return { kind: 'no-championship' };
    }
    const cards = toStageCards(state.snapshot, this.store.nextStage()?.id);
    return cards.length === 0 ? { kind: 'no-stages' } : { kind: 'stages', cards };
  });

  protected retry(): void {
    this.store.load();
  }
}
