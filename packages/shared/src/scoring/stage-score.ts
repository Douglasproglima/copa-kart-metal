import { FASTEST_LAP_BONUS, POLE_BONUS } from './constants';
import { stagePoints } from './points';
import type { RaceResultInput, StageInput } from './types';

export interface ScoredStage {
  readonly stageNumber: number;
  readonly isFinal: boolean;
  readonly positionPoints: number;
  readonly bonusPoints: number;
  readonly total: number;
}

function bonusPoints(result: RaceResultInput): number {
  const pole = result.pole ? POLE_BONUS : 0;
  const fastestLap = result.completed && result.fastestLap ? FASTEST_LAP_BONUS : 0;
  return pole + fastestLap;
}

function positionPoints(stage: StageInput, result: RaceResultInput): number {
  return result.completed ? stagePoints(stage.weightTenths, result.position) : 0;
}

export function scoreStage(stage: StageInput, result: RaceResultInput | undefined): ScoredStage {
  const position = result ? positionPoints(stage, result) : 0;
  const bonus = result ? bonusPoints(result) : 0;
  return {
    stageNumber: stage.number,
    isFinal: stage.isFinal,
    positionPoints: position,
    bonusPoints: bonus,
    total: position + bonus,
  };
}
