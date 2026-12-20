import { formatDateTime } from './date-time';

describe('formatDateTime', () => {
  it('writes the day, the month and the time as "16/01 às 18:00", in the Sao Paulo time zone', () => {
    expect(formatDateTime(new Date('2027-01-16T21:00:00Z'))).toBe('16/01 às 18:00');
  });

  it('keeps the zero of the morning hour and of the minutes', () => {
    expect(formatDateTime(new Date('2026-12-19T12:05:00Z'))).toBe('19/12 às 09:05');
  });

  it('crosses midnight with the Sao Paulo offset, not with UTC', () => {
    expect(formatDateTime(new Date('2027-03-14T02:30:00Z'))).toBe('13/03 às 23:30');
  });
});
