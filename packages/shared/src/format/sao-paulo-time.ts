const saoPauloFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export interface SaoPauloParts {
  readonly day: string;
  readonly month: string;
  readonly hour: string;
  readonly minute: string;
}

export function saoPauloParts(date: Date): SaoPauloParts {
  const parts = Object.fromEntries(saoPauloFormat.formatToParts(date).map((part) => [part.type, part.value]));
  return { day: parts['day'], month: parts['month'], hour: parts['hour'], minute: parts['minute'] };
}

function isWholeHour({ minute }: Pick<SaoPauloParts, 'minute'>): boolean {
  return minute === '00';
}

export function formatHourOfDay(parts: Pick<SaoPauloParts, 'hour' | 'minute'>): string {
  return `${String(Number(parts.hour))}h${isWholeHour(parts) ? '' : parts.minute}`;
}
