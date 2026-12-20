import { saoPauloParts } from './sao-paulo-time';

export function formatDateTime(date: Date): string {
  const { day, month, hour, minute } = saoPauloParts(date);
  return `${day}/${month} às ${hour}:${minute}`;
}
