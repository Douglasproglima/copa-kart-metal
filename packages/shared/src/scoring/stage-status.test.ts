import { isStageStatus, STAGE_STATUSES } from './stage-status';

describe('isStageStatus', () => {
  it.each(STAGE_STATUSES)('accepts %s', (status) => {
    expect(isStageStatus(status)).toBe(true);
  });

  it.each(['done', 'Finished', '', 'canceled'])('rejects "%s"', (value) => {
    expect(isStageStatus(value)).toBe(false);
  });

  it('lists the three statuses of the database', () => {
    expect([...STAGE_STATUSES]).toEqual(['upcoming', 'finished', 'cancelled']);
  });
});
