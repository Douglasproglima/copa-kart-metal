import type { StageStatus } from '../scoring/stage-status';

interface DatedStage {
  readonly status: StageStatus;
  readonly startsAt: Date | null;
}

interface FeaturedStage<Stage> {
  readonly stage: Stage;
  readonly isNext: boolean;
}

export function pickFeaturedStage<Stage extends DatedStage>(stages: readonly Stage[]): FeaturedStage<Stage> | null {
  const upcoming = stages.filter((stage) => stage.status === 'upcoming');
  const next = upcoming.find((stage) => stage.startsAt !== null);
  if (next !== undefined) {
    return { stage: next, isNext: true };
  }
  const undated = upcoming.at(0);
  return undated === undefined ? null : { stage: undated, isNext: false };
}
