import { saoPauloParts } from './sao-paulo-time';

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
