import { FIRST_PLACE } from '../scoring/constants';
import type { StageStatus } from '../scoring/stage-status';

interface StageIdentity {
  readonly id: number;
  readonly status: StageStatus;
}

interface ResultOfStage {
  readonly stageId: number;
  readonly driverId: number;
  readonly completed: boolean;
  readonly finishPosition: number | null;
}

export function stageWinnerDriverId(stage: StageIdentity, results: readonly ResultOfStage[]): number | null {
  if (stage.status !== 'finished') {
    return null;
  }
  const winner = results.find(
    (result) => result.stageId === stage.id && result.completed && result.finishPosition === FIRST_PLACE,
  );
  return winner?.driverId ?? null;
}
