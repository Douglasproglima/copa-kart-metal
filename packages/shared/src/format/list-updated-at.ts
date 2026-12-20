import { formatHourOfDay, saoPauloParts } from './sao-paulo-time';

export function formatListUpdatedAt(date: Date): string {
  const parts = saoPauloParts(date);
  return `${parts.day}/${parts.month}, às ${formatHourOfDay(parts)}`;
}
