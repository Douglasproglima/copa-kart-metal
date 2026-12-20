import { formatListUpdatedAt } from './list-updated-at';

describe('formatListUpdatedAt', () => {
  it('writes the day, the month and the whole hour with an "h", in the Sao Paulo time zone', () => {
    expect(formatListUpdatedAt(new Date('2027-01-16T00:00:00Z'))).toBe('15/01, às 21h');
  });

  it('writes the morning hour without the zero, as in "às 9h"', () => {
    expect(formatListUpdatedAt(new Date('2026-12-19T12:00:00Z'))).toBe('19/12, às 9h');
    expect(formatListUpdatedAt(new Date('2026-12-19T12:05:00Z'))).toBe('19/12, às 9h05');
  });

  it('keeps the minutes when the hour is not a whole one', () => {
    expect(formatListUpdatedAt(new Date('2027-01-16T00:05:00Z'))).toBe('15/01, às 21h05');
  });

  it('crosses midnight with the Sao Paulo offset, not with UTC', () => {
    expect(formatListUpdatedAt(new Date('2027-03-14T02:30:00Z'))).toBe('13/03, às 23h30');
  });
});
