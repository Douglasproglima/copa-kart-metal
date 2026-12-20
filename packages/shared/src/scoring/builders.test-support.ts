import type { CompletedResult, DriverInput, NotCompletedResult, StageInput, StandingRow } from './types';

export function stage(number: number, overrides: Partial<StageInput> = {}): StageInput {
  return { id: `stage-${String(number)}`, number, status: 'finished', weightTenths: 10, isFinal: false, ...overrides };
}

export function driver(id: string, drawOrder: number | null = null): DriverInput {
  return { id, name: id, drawOrder };
}

export function completed(driverId: string, stageNumber: number, position: number): CompletedResult {
  return {
    driverId,
    stageId: `stage-${String(stageNumber)}`,
    completed: true,
    position,
    pole: false,
    fastestLap: false,
  };
}

export function notCompleted(driverId: string, stageNumber: number): NotCompletedResult {
  return {
    driverId,
    stageId: `stage-${String(stageNumber)}`,
    completed: false,
    position: null,
    pole: false,
    fastestLap: false,
  };
}

export function grossTotalOf(row: StandingRow): number {
  return row.stageScores.reduce((sum, score) => sum + score.total, 0);
}

export function discardedNumbersOf(row: StandingRow): readonly number[] {
  return row.stageScores.filter((score) => score.discarded).map((score) => score.stageNumber);
}
