import type { ChampionshipSnapshot } from '../../state/championship-store';
import { toStageCardView, type StageCardView } from '../../ui/stage-card/stage-card';

type Snapshot = Pick<ChampionshipSnapshot, 'stages' | 'drivers' | 'results'>;

const WINNING_POSITION = 1;

export function toStageCards({ stages, drivers, results }: Snapshot, nextStageId?: number): StageCardView[] {
  const ordered = [...stages].sort((first, second) => first.stageNumber - second.stageNumber);
  const nicknameByDriverId = new Map(drivers.map((driver) => [driver.id, driver.nickname]));
  const winnerByStageId = new Map(
    results
      .filter((result) => result.completed && result.finishPosition === WINNING_POSITION)
      .map((result) => [result.stageId, nicknameByDriverId.get(result.driverId) ?? null]),
  );
  return ordered.map((stage) =>
    toStageCardView(stage, {
      isNext: stage.id === nextStageId,
      winnerNickname: stage.status === 'finished' ? (winnerByStageId.get(stage.id) ?? null) : null,
    }),
  );
}
