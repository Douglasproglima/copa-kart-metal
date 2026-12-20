import type { StageStatus } from '../scoring/stage-status';

interface StatusOnly {
  readonly status: StageStatus;
}

export function isChampionshipOver(stages: readonly StatusOnly[]): boolean {
  const hasFinished = stages.some((stage) => stage.status === 'finished');
  const hasUpcoming = stages.some((stage) => stage.status === 'upcoming');
  return hasFinished && !hasUpcoming;
}
