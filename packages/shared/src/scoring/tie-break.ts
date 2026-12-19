import { FIRST_PLACE, NOT_COMPLETED_RANK, SECOND_PLACE } from './constants';
import type { DriverInput } from './types';

export interface TieBreakCandidate {
  readonly driver: DriverInput;
  readonly placements: readonly (number | null)[];
}

export interface TieBreakContext {
  readonly finalStageIndex: number | null;
  readonly lastPlace: number;
}

type SortKey = readonly number[];

type TieBreakCriterion = <T extends TieBreakCandidate>(
  candidate: T,
  group: readonly T[],
  context: TieBreakContext,
) => SortKey;

function rankOf(placement: number | null): number {
  return placement ?? NOT_COMPLETED_RANK;
}

function countPlacements(placements: readonly (number | null)[], rank: number): number {
  return placements.filter((placement) => placement === rank).length;
}

function ranksAfterFirst(lastPlace: number): readonly number[] {
  const length = Math.max(0, lastPlace - FIRST_PLACE);
  return Array.from({ length }, (_, offset) => SECOND_PLACE + offset);
}

const mostWins: TieBreakCriterion = (candidate) => [-countPlacements(candidate.placements, FIRST_PLACE)];

const mostPlacesByRank: TieBreakCriterion = (candidate, _group, context) =>
  ranksAfterFirst(context.lastPlace).map((rank) => -countPlacements(candidate.placements, rank));

const bestFinalPosition: TieBreakCriterion = (candidate, _group, context) =>
  context.finalStageIndex === null ? [] : [rankOf(candidate.placements[context.finalStageIndex])];

const bestRecentStages: TieBreakCriterion = (candidate) => [...candidate.placements].reverse().map(rankOf);

const earliestDrawOrder: TieBreakCriterion = (candidate, group) => {
  const { drawOrder } = candidate.driver;
  const everyoneDrew = group.every((other) => other.driver.drawOrder !== null);
  return everyoneDrew && drawOrder !== null ? [drawOrder] : [];
};

const TIE_BREAK_CRITERIA: readonly TieBreakCriterion[] = [
  mostWins,
  mostPlacesByRank,
  bestFinalPosition,
  bestRecentStages,
  earliestDrawOrder,
];

function compareKeys(first: SortKey, second: SortKey): number {
  const differingIndex = first.findIndex((value, index) => value !== second[index]);
  return differingIndex === -1 ? 0 : first[differingIndex] - second[differingIndex];
}

interface KeyedCandidate<T> {
  readonly candidate: T;
  readonly key: SortKey;
}

function splitByCriterion<T extends TieBreakCandidate>(
  group: readonly T[],
  criterion: TieBreakCriterion,
  context: TieBreakContext,
): readonly (readonly T[])[] {
  const ordered = group
    .map((candidate): KeyedCandidate<T> => ({ candidate, key: criterion(candidate, group, context) }))
    .sort((first, second) => compareKeys(first.key, second.key));
  const clusters: KeyedCandidate<T>[][] = [];
  for (const entry of ordered) {
    const lastCluster = clusters.at(-1);
    if (lastCluster && compareKeys(lastCluster[0].key, entry.key) === 0) {
      lastCluster.push(entry);
    } else {
      clusters.push([entry]);
    }
  }
  return clusters.map((cluster) => cluster.map((entry) => entry.candidate));
}

export function orderTiedGroup<T extends TieBreakCandidate>(
  group: readonly T[],
  context: TieBreakContext,
): readonly (readonly T[])[] {
  return TIE_BREAK_CRITERIA.reduce<readonly (readonly T[])[]>(
    (clusters, criterion) =>
      clusters.flatMap((cluster) => (cluster.length > 1 ? splitByCriterion(cluster, criterion, context) : [cluster])),
    [group],
  );
}
