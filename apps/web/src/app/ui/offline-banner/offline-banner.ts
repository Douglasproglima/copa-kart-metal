import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const dataMomentFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
});

@Component({
  selector: 'ckm-offline-banner',
  templateUrl: './offline-banner.html',
  styleUrl: './offline-banner.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfflineBanner {
  readonly fetchedAt = input<Date | null>(null);
  protected readonly dataMoment = computed(() => {
    const moment = this.fetchedAt();
    return moment === null ? null : dataMomentFormat.format(moment);
  });
}
