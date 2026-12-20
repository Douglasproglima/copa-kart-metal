import { FASTEST_LAP_BONUS, POLE_BONUS } from './constants';
import { stagePoints } from './points';
import type { RaceResultInput, ScoredStage, StageInput } from './types';

function earnsFastestLap(result: RaceResultInput): boolean {
  return result.completed && result.fastestLap;
}

function bonusPoints(result: RaceResultInput): number {
  const pole = result.pole ? POLE_BONUS : 0;
  const fastestLap = earnsFastestLap(result) ? FASTEST_LAP_BONUS : 0;
  return pole + fastestLap;
}

function positionPoints(stage: StageInput, result: RaceResultInput): number {
  return result.completed ? stagePoints(stage.weightTenths, result.position) : 0;
}

function absentScore(stage: StageInput): ScoredStage {
  return {
    stageNumber: stage.number,
    isFinal: stage.isFinal,
    participation: 'absent',
    position: null,
    pole: false,
    fastestLap: false,
    positionPoints: 0,
    bonusPoints: 0,
    total: 0,
  };
}

export function scoreStage(stage: StageInput, result: RaceResultInput | undefined): ScoredStage {
  if (result === undefined) {
    return absentScore(stage);
  }
  const points = positionPoints(stage, result);
  const bonus = bonusPoints(result);
  return {
    stageNumber: stage.number,
    isFinal: stage.isFinal,
    participation: result.completed ? 'completed' : 'not-completed',
    position: result.position,
    pole: result.pole,
    fastestLap: earnsFastestLap(result),
    positionPoints: points,
    bonusPoints: bonus,
    total: points + bonus,
  };
}
