import type { CompletedResult, DriverInput, NotCompletedResult, StageInput } from './types';

export function stage(number: number, overrides: Partial<StageInput> = {}): StageInput {
  return { id: `stage-${String(number)}`, number, status: 'finished', weightTenths: 10, isFinal: false, ...overrides };
}

export function driver(id: string, drawOrder: number | null = null): DriverInput {
  return { id, nickname: id, drawOrder };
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
