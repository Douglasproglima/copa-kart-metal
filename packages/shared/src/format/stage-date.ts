import { formatDateTime } from './date-time';

const WITHOUT_DATE = 'Data a definir';

export function formatStageDate(date: Date | null): string {
  return date === null ? WITHOUT_DATE : formatDateTime(date);
}
