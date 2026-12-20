import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const dataMomentTime = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'America/Sao_Paulo',
});

const copyMomentDay = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'America/Sao_Paulo',
});

const copyMomentTime = new Intl.DateTimeFormat('pt-BR', {
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'America/Sao_Paulo',
});

function formatDataMoment(moment: Date): string {
  return `${copyMomentDay.format(moment)}, às ${dataMomentTime.format(moment)}`;
}

function formatCopyMoment(moment: Date): string {
  const parts = copyMomentTime.formatToParts(moment);
  const part = (type: string) => parts.find((candidate) => candidate.type === type)?.value ?? '';
  const minutes = part('minute') === '00' ? '' : part('minute');
  return `${copyMomentDay.format(moment)}, às ${part('hour')}h${minutes}`;
}

@Component({
  selector: 'ckm-offline-banner',
  templateUrl: './offline-banner.html',
  styleUrl: './offline-banner.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfflineBanner {
  readonly fetchedAt = input<Date | null>(null);
  readonly copyOf = input<Date | null>(null);
  protected readonly copyMoment = computed(() => {
    const moment = this.copyOf();
    return moment === null ? null : formatCopyMoment(moment);
  });
  protected readonly dataMoment = computed(() => {
    const moment = this.fetchedAt();
    return moment === null ? null : formatDataMoment(moment);
  });
}
