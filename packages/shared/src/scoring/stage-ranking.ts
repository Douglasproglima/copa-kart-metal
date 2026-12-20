import { NOT_COMPLETED_RANK } from './constants';
import { compareNames } from './name-order';
import { scoreStage } from './stage-score';
import type { DriverInput, RaceResultInput, StageInput, StageParticipation, StandingsInput } from './types';

export interface StageRankingRow {
  readonly driverId: string;
  readonly name: string;
  readonly participation: StageParticipation;
  readonly position: number | null;
  readonly points: number;
  readonly pole: boolean;
  readonly fastestLap: boolean;
}

function toRow(driver: DriverInput, stage: StageInput, result: RaceResultInput | undefined): StageRankingRow {
  const scored = scoreStage(stage, result);
  return {
    driverId: driver.id,
    name: driver.name,
    participation: scored.participation,
    position: scored.position,
    points: scored.total,
    pole: scored.pole,
    fastestLap: scored.fastestLap,
  };
}

function completedFirst(first: StageRankingRow, second: StageRankingRow): number {
  return (
    (first.position ?? NOT_COMPLETED_RANK) - (second.position ?? NOT_COMPLETED_RANK) ||
    second.points - first.points ||
    compareNames(first.name, second.name)
  );
}

export function stageRanking(input: StandingsInput, stageNumber: number): readonly StageRankingRow[] {
  const stage = input.stages.find((candidate) => candidate.number === stageNumber && candidate.status === 'finished');
  if (stage === undefined) {
    return [];
  }
  const resultsByDriver = new Map(
    input.results.filter((result) => result.stageId === stage.id).map((result) => [result.driverId, result]),
  );
  return input.drivers.map((driver) => toRow(driver, stage, resultsByDriver.get(driver.id))).sort(completedFirst);
}
