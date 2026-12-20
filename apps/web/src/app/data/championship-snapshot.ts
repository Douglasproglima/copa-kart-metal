import type { Championship } from './championship.service';
import type { Driver } from './driver.service';
import type { RaceResult } from './race-result.service';
import type { StageEntry } from './stage-entry.service';
import type { Stage } from './stage.service';

export interface ChampionshipSnapshot {
  readonly championship: Championship | null;
  readonly stages: readonly Stage[];
  readonly drivers: readonly Driver[];
  readonly results: readonly RaceResult[];
  readonly entries: readonly StageEntry[];
}

export function emptySnapshot(championship: Championship | null): ChampionshipSnapshot {
  return { championship, stages: [], drivers: [], results: [], entries: [] };
}
