export const PODIUM_LAST_POSITION = 3;

const byTextOnScreen = new Intl.Collator('pt-BR', { sensitivity: 'base' });

interface RankedDriver {
  readonly name: string;
  readonly position: number;
  readonly total: number;
}

export interface PodiumStep {
  readonly position: number;
  readonly names: readonly string[];
  readonly total: number;
  readonly tied: boolean;
}

function stepOf(position: number, drivers: readonly RankedDriver[]): PodiumStep {
  const names = drivers.map((driver) => driver.name).sort(byTextOnScreen.compare);
  return { position, names, total: drivers[0].total, tied: names.length > 1 };
}

export function podiumSteps(rows: readonly RankedDriver[]): PodiumStep[] {
  const positions = [...new Set(rows.map((row) => row.position))]
    .filter((position) => position <= PODIUM_LAST_POSITION)
    .sort((first, second) => first - second);
  return positions.map((position) =>
    stepOf(
      position,
      rows.filter((row) => row.position === position),
    ),
  );
}
