import { stagePoints, type StageStatus } from '@copa-kart-metal/shared';

export interface WeightedStage {
  readonly status: StageStatus;
  readonly weightTenths: number;
  readonly isFinal: boolean;
}

export interface WeightColumn {
  readonly weightTenths: number;
  readonly includesFinal: boolean;
  readonly pointsByPosition: readonly number[];
}

export interface PointsTable {
  readonly positions: readonly number[];
  readonly columns: readonly WeightColumn[];
}

export function buildPointsTable(stages: readonly WeightedStage[], driverCount: number): PointsTable {
  const scoringStages = stages.filter((stage) => stage.status !== 'cancelled');
  const weights = [...new Set(scoringStages.map((stage) => stage.weightTenths))].sort(
    (first, second) => first - second,
  );
  const positions = Array.from({ length: driverCount }, (_, index) => index + 1);
  const columns = weights.map((weightTenths) => ({
    weightTenths,
    includesFinal: scoringStages.some((stage) => stage.isFinal && stage.weightTenths === weightTenths),
    pointsByPosition: positions.map((position) => stagePoints(weightTenths, position)),
  }));
  return { positions, columns };
}
