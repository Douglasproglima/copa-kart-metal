import type { Championship } from './championship.service';
import type { Driver } from './driver.service';
import type { RaceResult } from './race-result.service';
import type { StageEntry } from './stage-entry.service';
import type { Stage } from './stage.service';

export interface ChampionshipLists {
  readonly championship: Championship | null;
  readonly stages: Stage[];
  readonly drivers: Driver[];
  readonly results: RaceResult[];
  readonly entries: StageEntry[];
}

export function emptyChampionshipData(championship: Championship | null): ChampionshipLists {
  return { championship, stages: [], drivers: [], results: [], entries: [] };
}
