import { DISCARDED_STAGES_PER_DRIVER, MINIMUM_FINISHED_STAGES_FOR_DISCARD } from './constants';
import type { ScoredStage } from './stage-score';
import type { StageInput } from './types';

export function isDiscardActive(finishedStages: readonly StageInput[]): boolean {
  const discardable = finishedStages.filter((stage) => !stage.isFinal);
  return discardable.length >= MINIMUM_FINISHED_STAGES_FOR_DISCARD;
}

function lowestTotalFirst(first: ScoredStage, second: ScoredStage): number {
  return first.total - second.total || first.stageNumber - second.stageNumber;
}

export function selectDiscardedStageNumbers(scores: readonly ScoredStage[]): readonly number[] {
  return scores
    .filter((score) => !score.isFinal)
    .sort(lowestTotalFirst)
    .slice(0, DISCARDED_STAGES_PER_DRIVER)
    .map((score) => score.stageNumber);
}
