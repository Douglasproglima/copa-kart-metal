import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { choosePlural } from '@copa-kart-metal/shared';

export type RankingRowVariant = 'standings' | 'stage';

type PositionChange = 'up' | 'down' | 'same';

const PODIUM_PLACES = ['gold', 'silver', 'bronze'] as const;

function kindOfChange(change: number | null): PositionChange | null {
  if (change === null) {
    return null;
  }
  if (change > 0) {
    return 'up';
  }
  return change < 0 ? 'down' : 'same';
}

function describeChange(kind: PositionChange | null, places: number): string {
  const noun = choosePlural(places, 'posição', 'posições');
  switch (kind) {
    case 'up':
      return `Subiu ${String(places)} ${noun}`;
    case 'down':
      return `Caiu ${String(places)} ${noun}`;
    default:
      return 'Manteve a posição';
  }
}

@Component({
  selector: 'ckm-ranking-row',
  imports: [NgTemplateOutlet],
  templateUrl: './ranking-row.html',
  styleUrl: './ranking-row.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.ckm-steel-card]': "variant() === 'stage'" },
})
export class RankingRow {
  readonly position = input.required<number | null>();
  readonly tied = input(false);
  readonly change = input<number | null>(null);
  readonly name = input.required<string>();
  readonly points = input.required<number>();
  readonly bonuses = input<readonly string[]>([]);
  readonly note = input<string | null>(null);
  readonly variant = input<RankingRowVariant>('standings');
  readonly expanded = input(false);
  readonly toggled = output();

  protected readonly podium = computed(() => {
    const position = this.position();
    return position === null ? null : (PODIUM_PLACES.at(position - 1) ?? null);
  });

  protected readonly changeKind = computed(() => kindOfChange(this.change()));

  protected readonly changeLabel = computed(() => describeChange(this.changeKind(), Math.abs(this.change() ?? 0)));
}
