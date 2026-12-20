import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatListUpdatedAt, saoPauloParts } from '@copa-kart-metal/shared';

function formatFetchedAt(moment: Date): string {
  const { day, month, hour, minute } = saoPauloParts(moment);
  return `${day}/${month}, às ${hour}:${minute}`;
}

@Component({
  selector: 'ckm-offline-banner',
  templateUrl: './offline-banner.html',
  styleUrl: './offline-banner.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfflineBanner {
  readonly fetchedAt = input<Date | null>(null);
  readonly copyMadeAt = input<Date | null>(null);
  protected readonly copyMadeAtText = computed(() => {
    const moment = this.copyMadeAt();
    return moment === null ? null : formatListUpdatedAt(moment);
  });
  protected readonly fetchedAtText = computed(() => {
    const moment = this.fetchedAt();
    return moment === null ? null : formatFetchedAt(moment);
  });
}
