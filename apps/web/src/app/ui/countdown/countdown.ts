import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { choosePlural, timeUntil } from '@copa-kart-metal/shared';

const REFRESH_INTERVAL_MS = 60_000;

@Component({
  selector: 'ckm-countdown',
  templateUrl: './countdown.html',
  styleUrl: './countdown.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Countdown {
  readonly target = input.required<Date>();
  private readonly now = signal(new Date());
  protected readonly remaining = computed(() => timeUntil(this.target(), this.now()));
  protected readonly dayLabel = computed(() => choosePlural(this.remaining().days, 'dia', 'dias'));
  protected readonly spokenText = computed(() => {
    const { days, hours, minutes } = this.remaining();
    return `Faltam ${String(days)} ${this.dayLabel()}, ${String(hours)} ${choosePlural(hours, 'hora', 'horas')} e ${String(minutes)} ${choosePlural(minutes, 'minuto', 'minutos')}`;
  });

  constructor() {
    const timer = setInterval(() => {
      this.now.set(new Date());
    }, REFRESH_INTERVAL_MS);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
    });
  }
}
