import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const WEIGHT_STEPS_PER_UNIT = 10;
const weightFormat = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

@Component({
  selector: 'ckm-weight-badge',
  templateUrl: './weight-badge.html',
  styleUrl: './weight-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeightBadge {
  readonly weightTenths = input.required<number>();
  readonly isFinal = input(false);
  protected readonly label = computed(
    () => `Peso ${weightFormat.format(this.weightTenths() / WEIGHT_STEPS_PER_UNIT)}x`,
  );
}
