const MILLISECONDS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const MINUTES_PER_DAY = MINUTES_PER_HOUR * HOURS_PER_DAY;

export interface TimeRemaining {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
}

export function timeUntil(target: Date, now: Date): TimeRemaining {
  const totalMinutes = Math.max(0, Math.floor((target.getTime() - now.getTime()) / MILLISECONDS_PER_MINUTE));
  return {
    days: Math.floor(totalMinutes / MINUTES_PER_DAY),
    hours: Math.floor((totalMinutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR),
    minutes: totalMinutes % MINUTES_PER_HOUR,
  };
}
