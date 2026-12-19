import type { RaceResultInput, StageInput, StandingsInput } from '@copa-kart-metal/shared';
import type { Driver } from '../data/driver.service';
import type { RaceResult } from '../data/race-result.service';
import type { Stage } from '../data/stage.service';

export interface ChampionshipData {
  readonly stages: readonly Stage[];
  readonly drivers: readonly Driver[];
  readonly results: readonly RaceResult[];
}

function toStageInput(stage: Stage): StageInput {
  return {
    id: String(stage.id),
    number: stage.stageNumber,
    status: stage.status,
    weightTenths: stage.weightTenths,
    isFinal: stage.isFinal,
  };
}

function toResultInput(result: RaceResult): RaceResultInput {
  const common = {
    driverId: String(result.driverId),
    stageId: String(result.stageId),
    pole: result.pole,
    fastestLap: result.fastestLap,
  };
  return result.finishPosition === null
    ? { ...common, completed: false, position: null }
    : { ...common, completed: true, position: result.finishPosition };
}

export function toStandingsInput(data: ChampionshipData): StandingsInput {
  return {
    stages: data.stages.map(toStageInput),
    drivers: data.drivers.map((driver) => ({
      id: String(driver.id),
      nickname: driver.nickname,
      drawOrder: driver.drawOrder,
    })),
    results: data.results.map(toResultInput),
  };
}
