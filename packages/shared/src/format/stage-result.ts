import type { ScoredStage } from '../scoring/types';

export function describeStageResult({
  participation,
  position,
}: Pick<ScoredStage, 'participation' | 'position'>): string {
  switch (participation) {
    case 'completed':
      return `${String(position)}º`;
    case 'not-completed':
      return 'Não terminou';
    case 'absent':
      return 'Faltou';
  }
}
