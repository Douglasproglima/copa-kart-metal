import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { describeDiscardRule } from '@copa-kart-metal/shared';

export const DISCARD_TITLE_ID = 'discard-title';

@Component({
  selector: 'ckm-discard-badge',
  imports: [RouterLink],
  template: `
    <span class="badge">Descarte ativo</span>
    <span class="explanation">{{ explanation }}</span>
    <a class="link" routerLink="/regras" [fragment]="discardTitleId">Como o descarte funciona</a>
  `,
  styleUrl: './discard-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiscardBadge {
  protected readonly discardTitleId = DISCARD_TITLE_ID;
  protected readonly explanation = describeDiscardRule();
}
