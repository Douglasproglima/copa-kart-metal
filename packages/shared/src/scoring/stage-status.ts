export const STAGE_STATUSES = ['upcoming', 'finished', 'cancelled'] as const;

export type StageStatus = (typeof STAGE_STATUSES)[number];

export function isStageStatus(value: string): value is StageStatus {
  return (STAGE_STATUSES as readonly string[]).includes(value);
}
