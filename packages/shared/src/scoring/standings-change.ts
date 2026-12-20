import { lastFinishedStage } from '../stages/last-finished-stage';
import { computeStandings, standingsUpTo } from './standings';
import type { StandingRow, Standings, StandingsInput } from './types';

export interface StandingRowWithChange extends StandingRow {
  readonly change: number | null;
}

interface StandingsWithChange {
  readonly rows: readonly StandingRowWithChange[];
  readonly discardActive: boolean;
}

function previousFinishedStageNumber(input: StandingsInput): number | undefined {
  const last = lastFinishedStage(input.stages);
  if (last === null) {
    return undefined;
  }
  return lastFinishedStage(input.stages.filter((stage) => stage.number < last.number))?.number;
}

function positionsByDriver(standings: Standings): Readonly<Record<string, number>> {
  return Object.fromEntries(standings.rows.map((row) => [row.driverId, row.position]));
}

export function standingsWithChange(
  input: StandingsInput,
  current: Standings = computeStandings(input),
): StandingsWithChange {
  const previousStageNumber = previousFinishedStageNumber(input);
  if (previousStageNumber === undefined) {
    return { discardActive: current.discardActive, rows: current.rows.map((row) => ({ ...row, change: null })) };
  }
  const previousPositions = positionsByDriver(standingsUpTo(input, previousStageNumber));
  return {
    discardActive: current.discardActive,
    rows: current.rows.map((row) => ({ ...row, change: previousPositions[row.driverId] - row.position })),
  };
}
