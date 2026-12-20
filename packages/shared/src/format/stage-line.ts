import type { StageScore } from '../scoring/types';
import { describeStageResult } from './stage-result';

export function describeStageScore(score: StageScore): string {
  return `Etapa ${String(score.stageNumber)} · ${describeStageResult(score)} · ${String(score.total)} pts`;
}
