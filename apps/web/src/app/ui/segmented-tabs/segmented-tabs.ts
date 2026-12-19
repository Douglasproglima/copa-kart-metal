import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface TabOption {
  readonly id: string;
  readonly label: string;
}

@Component({
  selector: 'ckm-segmented-tabs',
  templateUrl: './segmented-tabs.html',
  styleUrl: './segmented-tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentedTabs {
  readonly tabs = input.required<readonly TabOption[]>();
  readonly label = input.required<string>();
  readonly selected = model.required<string>();
}
