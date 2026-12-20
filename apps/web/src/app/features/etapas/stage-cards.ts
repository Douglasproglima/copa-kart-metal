import { stageWinnerDriverId } from '@copa-kart-metal/shared';
import type { ChampionshipSnapshot } from '../../state/championship-store';
import { confirmedDriversOf } from '../../state/confirmed-drivers';
import { toStageCardView, type StageCardView } from '../../ui/stage-card/stage-card';

type Snapshot = Pick<ChampionshipSnapshot, 'stages' | 'drivers' | 'results' | 'entries'>;

export function toStageCards(snapshot: Snapshot, nextStageId?: number): StageCardView[] {
  const { stages, drivers, results } = snapshot;
  const nameByDriverId = new Map(drivers.map((driver) => [driver.id, driver.name]));
  return stages.map((stage) => {
    const winnerId = stageWinnerDriverId(stage, results);
    return toStageCardView(stage, {
      isNext: stage.id === nextStageId,
      winnerName: winnerId === null ? null : (nameByDriverId.get(winnerId) ?? null),
      confirmed: stage.id === nextStageId ? confirmedDriversOf(stage.id, snapshot) : null,
    });
  });
}
