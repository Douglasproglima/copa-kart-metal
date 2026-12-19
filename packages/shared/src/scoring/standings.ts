import { FIRST_PLACE } from './constants';
import { isDiscardActive, selectDiscardedStageNumbers } from './discard';
import { scoreStage } from './stage-score';
import { orderTiedGroup, type TieBreakCandidate, type TieBreakContext } from './tie-break';
import type {
  DriverInput,
  RaceResultInput,
  StageInput,
  StageScore,
  StandingRow,
  Standings,
  StandingsInput,
} from './types';

interface DriverStanding extends TieBreakCandidate {
  readonly total: number;
  readonly grossTotal: number;
  readonly stageScores: readonly StageScore[];
  readonly discardedStageNumbers: readonly number[];
}

interface StandingsContext {
  readonly finishedStages: readonly StageInput[];
  readonly resultsByDriverAndStage: ReadonlyMap<string, RaceResultInput>;
  readonly discardActive: boolean;
}

function resultKey(driverId: string, stageId: string): string {
  return `${driverId}:${stageId}`;
}

function sum(values: readonly number[]): number {
  return values.reduce((accumulated, value) => accumulated + value, 0);
}

function finishedStagesInOrder(stages: readonly StageInput[]): readonly StageInput[] {
  return stages.filter((stage) => stage.status === 'finished').sort((first, second) => first.number - second.number);
}

function buildDriverStanding(driver: DriverInput, context: StandingsContext): DriverStanding {
  const results = context.finishedStages.map((stage) =>
    context.resultsByDriverAndStage.get(resultKey(driver.id, stage.id)),
  );
  const scores = context.finishedStages.map((stage, index) => scoreStage(stage, results[index]));
  const discardedStageNumbers = context.discardActive ? selectDiscardedStageNumbers(scores) : [];
  const stageScores = scores.map((score) => ({
    ...score,
    discarded: discardedStageNumbers.includes(score.stageNumber),
  }));
  const grossTotal = sum(scores.map((score) => score.total));
  const discardedTotal = sum(stageScores.filter((score) => score.discarded).map((score) => score.total));
  return {
    driver,
    placements: results.map((result) => result?.position ?? null),
    total: grossTotal - discardedTotal,
    grossTotal,
    stageScores,
    discardedStageNumbers,
  };
}

function buildTieBreakContext(
  finishedStages: readonly StageInput[],
  standings: readonly DriverStanding[],
): TieBreakContext {
  const finalIndex = finishedStages.findIndex((stage) => stage.isFinal);
  const allPlacements = standings.flatMap((standing) => standing.placements);
  return {
    finalStageIndex: finalIndex === -1 ? null : finalIndex,
    lastPlace: Math.max(FIRST_PLACE, ...allPlacements.map((placement) => placement ?? FIRST_PLACE)),
  };
}

function groupByTotal(standings: readonly DriverStanding[]): readonly (readonly DriverStanding[])[] {
  const byTotalDescending = [...standings].sort((first, second) => second.total - first.total);
  const groups: DriverStanding[][] = [];
  for (const standing of byTotalDescending) {
    const lastGroup = groups.at(-1);
    if (lastGroup?.[0].total === standing.total) {
      lastGroup.push(standing);
    } else {
      groups.push([standing]);
    }
  }
  return groups;
}

function toRows(clusters: readonly (readonly DriverStanding[])[]): readonly StandingRow[] {
  return clusters.flatMap((cluster, index) => {
    const position = FIRST_PLACE + clusters.slice(0, index).flat().length;
    return cluster.map((standing) => ({
      driverId: standing.driver.id,
      nickname: standing.driver.nickname,
      position,
      tied: cluster.length > 1,
      total: standing.total,
      grossTotal: standing.grossTotal,
      stageScores: standing.stageScores,
      discardedStageNumbers: standing.discardedStageNumbers,
    }));
  });
}

export function computeStandings(input: StandingsInput): Standings {
  const finishedStages = finishedStagesInOrder(input.stages);
  const context: StandingsContext = {
    finishedStages,
    resultsByDriverAndStage: new Map(
      input.results.map((result) => [resultKey(result.driverId, result.stageId), result]),
    ),
    discardActive: isDiscardActive(finishedStages),
  };
  const standings = input.drivers.map((driver) => buildDriverStanding(driver, context));
  const tieBreakContext = buildTieBreakContext(finishedStages, standings);
  const clusters = groupByTotal(standings).flatMap((group) => orderTiedGroup(group, tieBreakContext));
  return { rows: toRows(clusters), discardActive: context.discardActive };
}

export function standingsUpTo(input: StandingsInput, stageNumber: number): Standings {
  return computeStandings({ ...input, stages: input.stages.filter((stage) => stage.number <= stageNumber) });
}
