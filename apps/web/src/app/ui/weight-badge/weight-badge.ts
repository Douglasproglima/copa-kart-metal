import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatWeight } from '@copa-kart-metal/shared';

@Component({
  selector: 'ckm-weight-badge',
  templateUrl: './weight-badge.html',
  styleUrl: './weight-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeightBadge {
  readonly weightTenths = input.required<number>();
  readonly isFinal = input(false);
  readonly stacked = input(false);
  readonly cancelled = input(false);
  protected readonly value = computed(() => formatWeight(this.weightTenths()));
}
