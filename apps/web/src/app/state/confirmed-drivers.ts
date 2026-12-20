import { confirmedDriversOfStage, type ConfirmedDrivers } from '@copa-kart-metal/shared';
import type { Driver } from '../data/driver.service';
import type { StageEntry } from '../data/stage-entry.service';

interface EntriesData {
  readonly drivers: readonly Driver[];
  readonly entries: readonly StageEntry[];
}

export function confirmedDriversOf(stageId: number, { drivers, entries }: EntriesData): ConfirmedDrivers | null {
  return confirmedDriversOfStage(
    String(stageId),
    entries.map((entry) => ({
      stageId: String(entry.stageId),
      driverId: String(entry.driverId),
      confirmed: entry.confirmed,
      updatedAt: entry.updatedAt,
    })),
    drivers.map((driver) => ({ id: String(driver.id), nickname: driver.nickname })),
  );
}
