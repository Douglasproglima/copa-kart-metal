import { formatStageDate } from './stage-date';

describe('formatStageDate', () => {
  it('writes the day, the month and the time in the Sao Paulo time zone', () => {
    expect(formatStageDate(new Date('2027-02-27T21:00:00Z'))).toBe('27/02 às 18:00');
  });

  it('says the date is still to be defined when the stage has none', () => {
    expect(formatStageDate(null)).toBe('Data a definir');
  });

  it('crosses midnight with the Sao Paulo offset, not with UTC', () => {
    expect(formatStageDate(new Date('2027-03-14T02:30:00Z'))).toBe('13/03 às 23:30');
  });
});
