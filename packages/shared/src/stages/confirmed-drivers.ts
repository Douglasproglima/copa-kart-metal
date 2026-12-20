export interface StageEntryInput {
  readonly stageId: string;
  readonly driverId: string;
  readonly confirmed: boolean;
  readonly updatedAt: Date;
}

export interface EntryDriver {
  readonly id: string;
  readonly name: string;
}

export interface ConfirmedDrivers {
  readonly names: readonly string[];
  readonly updatedAt: Date;
}

const nameOrder = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

export function confirmedDriversOfStage(
  stageId: string,
  entries: readonly StageEntryInput[],
  drivers: readonly EntryDriver[],
): ConfirmedDrivers | null {
  const stageEntries = entries.filter((entry) => entry.stageId === stageId);
  if (!stageEntries.some((entry) => entry.confirmed)) {
    return null;
  }
  const nameByDriverId = new Map(drivers.map((driver) => [driver.id, driver.name]));
  const names = stageEntries
    .filter((entry) => entry.confirmed)
    .flatMap((entry) => nameByDriverId.get(entry.driverId) ?? [])
    .sort(nameOrder.compare);
  const lastChange = Math.max(...stageEntries.map((entry) => entry.updatedAt.getTime()));
  return { names, updatedAt: new Date(lastChange) };
}
