import { formatHourOfDay, saoPauloParts } from './sao-paulo-time';

describe('saoPauloParts', () => {
  it('gives the day, the month, the hour and the minute in the Sao Paulo time zone', () => {
    expect(saoPauloParts(new Date('2027-02-27T21:05:00Z'))).toEqual({
      day: '27',
      month: '02',
      hour: '18',
      minute: '05',
    });
  });

  it('crosses midnight with the Sao Paulo offset, not with UTC', () => {
    expect(saoPauloParts(new Date('2027-03-14T02:30:00Z'))).toMatchObject({ day: '13', hour: '23', minute: '30' });
  });
});

describe('formatHourOfDay', () => {
  it('writes the hour alone, with an "h", when it is a whole hour', () => {
    expect(formatHourOfDay({ hour: '21', minute: '00' })).toBe('21h');
  });

  it('keeps the minutes when the hour is not a whole one', () => {
    expect(formatHourOfDay({ hour: '21', minute: '30' })).toBe('21h30');
  });

  it('writes the morning hour without the zero', () => {
    expect(formatHourOfDay({ hour: '09', minute: '00' })).toBe('9h');
    expect(formatHourOfDay({ hour: '00', minute: '05' })).toBe('0h05');
  });
});
