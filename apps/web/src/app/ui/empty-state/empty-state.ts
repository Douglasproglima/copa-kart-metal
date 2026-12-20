import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ckm-empty-state',
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly heading = input.required<string>();
  readonly text = input.required<string>();
}
