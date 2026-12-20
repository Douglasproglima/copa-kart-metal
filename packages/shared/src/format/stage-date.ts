import { saoPauloParts } from './sao-paulo-time';

const WITHOUT_DATE = 'Data a definir';

export function formatStageDate(date: Date | null): string {
  if (date === null) {
    return WITHOUT_DATE;
  }
  const { day, month, hour, minute } = saoPauloParts(date);
  return `${day}/${month} às ${hour}:${minute}`;
}
