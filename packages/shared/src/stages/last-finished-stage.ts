import type { StageStatus } from '../scoring/stage-status';

interface NumberedStage {
  readonly number: number;
  readonly status: StageStatus;
}

export function lastFinishedStage<Stage extends NumberedStage>(stages: readonly Stage[]): Stage | null {
  return stages
    .filter((stage) => stage.status === 'finished')
    .reduce<Stage | null>((latest, stage) => (latest === null || stage.number > latest.number ? stage : latest), null);
}
