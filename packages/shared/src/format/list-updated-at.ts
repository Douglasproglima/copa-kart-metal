const listUpdatedAtFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function formatListUpdatedAt(date: Date): string {
  const parts = Object.fromEntries(listUpdatedAtFormat.formatToParts(date).map((part) => [part.type, part.value]));
  const minutes = parts['minute'] === '00' ? '' : parts['minute'];
  return `${parts['day']}/${parts['month']}, às ${parts['hour']}h${minutes}`;
}
