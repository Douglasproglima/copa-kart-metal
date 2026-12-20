import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

export interface TabOption {
  readonly id: string;
  readonly label: string;
}

export function tabElementId(tabId: string): string {
  return `tab-${tabId}`;
}

export function panelElementId(tabId: string): string {
  return `panel-${tabId}`;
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
  protected readonly selectedIndex = computed(() => this.tabs().findIndex((tab) => tab.id === this.selected()));
  protected readonly tabElementId = tabElementId;
  protected readonly panelElementId = panelElementId;
}
