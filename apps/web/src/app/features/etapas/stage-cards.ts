import type { ChampionshipSnapshot } from '../../state/championship-store';
import type { StageCardView } from '../../ui/stage-card/stage-card';

type Snapshot = Pick<ChampionshipSnapshot, 'stages' | 'drivers' | 'results'>;

const WINNING_POSITION = 1;

export function toStageCards({ stages, drivers, results }: Snapshot): StageCardView[] {
  const ordered = [...stages].sort((first, second) => first.stageNumber - second.stageNumber);
  const nextStageId = ordered.find((stage) => stage.status === 'upcoming' && stage.startsAt !== null)?.id;
  const nicknameByDriverId = new Map(drivers.map((driver) => [driver.id, driver.nickname]));
  const winnerByStageId = new Map(
    results
      .filter((result) => result.completed && result.finishPosition === WINNING_POSITION)
      .map((result) => [result.stageId, nicknameByDriverId.get(result.driverId) ?? null]),
  );
  return ordered.map((stage) => ({
    number: stage.stageNumber,
    title: stage.title,
    startsAt: stage.startsAt,
    location: stage.location,
    weightTenths: stage.weightTenths,
    isFinal: stage.isFinal,
    status: stage.status,
    isNext: stage.id === nextStageId,
    winnerNickname: stage.status === 'finished' ? (winnerByStageId.get(stage.id) ?? null) : null,
  }));
}
