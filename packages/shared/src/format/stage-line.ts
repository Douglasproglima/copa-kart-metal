import type { StageScore } from '../scoring/types';

function resultOf(score: StageScore): string {
  switch (score.participation) {
    case 'completed':
      return `${String(score.position)}º`;
    case 'not-completed':
      return 'Não completou';
    case 'absent':
      return 'Faltou';
  }
}

export function describeStageScore(score: StageScore): string {
  return `Etapa ${String(score.stageNumber)} · ${resultOf(score)} · ${String(score.total)} pts`;
}
