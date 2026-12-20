import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ckm-discard-badge',
  template: `<span class="badge">Descarte ativo</span>`,
  styleUrl: './discard-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiscardBadge {}
