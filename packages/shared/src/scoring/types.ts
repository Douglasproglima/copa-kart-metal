export type StageStatus = 'upcoming' | 'finished' | 'cancelled';

export interface StageInput {
  readonly id: string;
  readonly number: number;
  readonly status: StageStatus;
  readonly weightTenths: number;
  readonly isFinal: boolean;
}

export interface DriverInput {
  readonly id: string;
  readonly nickname: string;
  readonly drawOrder: number | null;
}

interface RaceResultBase {
  readonly driverId: string;
  readonly stageId: string;
  readonly pole: boolean;
  readonly fastestLap: boolean;
}

export interface CompletedResult extends RaceResultBase {
  readonly completed: true;
  readonly position: number;
}

export interface NotCompletedResult extends RaceResultBase {
  readonly completed: false;
  readonly position: null;
}

export type RaceResultInput = CompletedResult | NotCompletedResult;

export interface StandingsInput {
  readonly stages: readonly StageInput[];
  readonly drivers: readonly DriverInput[];
  readonly results: readonly RaceResultInput[];
}

export interface StageScore {
  readonly stageNumber: number;
  readonly isFinal: boolean;
  readonly positionPoints: number;
  readonly bonusPoints: number;
  readonly total: number;
  readonly discarded: boolean;
}

export interface StandingRow {
  readonly driverId: string;
  readonly nickname: string;
  readonly position: number;
  readonly tied: boolean;
  readonly total: number;
  readonly grossTotal: number;
  readonly stageScores: readonly StageScore[];
  readonly discardedStageNumbers: readonly number[];
}

export interface Standings {
  readonly rows: readonly StandingRow[];
  readonly discardActive: boolean;
}
