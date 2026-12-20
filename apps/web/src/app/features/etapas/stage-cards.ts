import type { ChampionshipSnapshot } from '../../state/championship-store';
import { confirmedDriversOf } from '../../state/confirmed-drivers';
import { toStageCardView, type StageCardView } from '../../ui/stage-card/stage-card';

type Snapshot = Pick<ChampionshipSnapshot, 'stages' | 'drivers' | 'results' | 'entries'>;

const WINNING_POSITION = 1;

export function toStageCards(snapshot: Snapshot, nextStageId?: number): StageCardView[] {
  const { stages, drivers, results } = snapshot;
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
      confirmed: stage.id === nextStageId ? confirmedDriversOf(stage.id, snapshot) : null,
    }),
  );
}
