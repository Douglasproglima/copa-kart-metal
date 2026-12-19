import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

type PositionChange = 'up' | 'down' | 'same';

const PODIUM_PLACES = ['gold', 'silver', 'bronze'] as const;

@Component({
  selector: 'ckm-ranking-row',
  templateUrl: './ranking-row.html',
  styleUrl: './ranking-row.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RankingRow {
  readonly position = input.required<number>();
  readonly tied = input(false);
  readonly change = input<number | null>(null);
  readonly nickname = input.required<string>();
  readonly points = input.required<number>();
  readonly bonuses = input<readonly string[]>([]);
  readonly expanded = input(false);
  readonly toggled = output();

  protected readonly podium = computed(() => PODIUM_PLACES.at(this.position() - 1) ?? null);

  protected readonly changeKind = computed<PositionChange | null>(() => {
    const change = this.change();
    if (change === null) {
      return null;
    }
    return change > 0 ? 'up' : change < 0 ? 'down' : 'same';
  });

  protected readonly changeLabel = computed(() => {
    const places = Math.abs(this.change() ?? 0);
    const noun = places === 1 ? 'posição' : 'posições';
    switch (this.changeKind()) {
      case 'up':
        return `Subiu ${String(places)} ${noun}`;
      case 'down':
        return `Caiu ${String(places)} ${noun}`;
      default:
        return 'Manteve a posição';
    }
  });
}
