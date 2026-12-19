const stageDateFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function formatStageDate(date: Date): string {
  const parts = Object.fromEntries(stageDateFormat.formatToParts(date).map((part) => [part.type, part.value]));
  return `${parts['day']}/${parts['month']} às ${parts['hour']}:${parts['minute']}`;
}
