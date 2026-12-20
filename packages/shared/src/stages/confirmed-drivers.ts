export interface StageEntryInput {
  readonly stageId: string;
  readonly driverId: string;
  readonly confirmed: boolean;
  readonly updatedAt: Date;
}

export interface EntryDriver {
  readonly id: string;
  readonly nickname: string;
}

export interface ConfirmedDrivers {
  readonly nicknames: readonly string[];
  readonly updatedAt: Date;
}

const nicknameOrder = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

export function confirmedDriversOfStage(
  stageId: string,
  entries: readonly StageEntryInput[],
  drivers: readonly EntryDriver[],
): ConfirmedDrivers | null {
  const stageEntries = entries.filter((entry) => entry.stageId === stageId);
  if (!stageEntries.some((entry) => entry.confirmed)) {
    return null;
  }
  const nicknameByDriverId = new Map(drivers.map((driver) => [driver.id, driver.nickname]));
  const nicknames = stageEntries
    .filter((entry) => entry.confirmed)
    .flatMap((entry) => nicknameByDriverId.get(entry.driverId) ?? [])
    .sort(nicknameOrder.compare);
  const lastChange = Math.max(...stageEntries.map((entry) => entry.updatedAt.getTime()));
  return { nicknames, updatedAt: new Date(lastChange) };
}
