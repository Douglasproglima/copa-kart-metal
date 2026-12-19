import { timeUntil } from './countdown';

describe('timeUntil', () => {
  const now = new Date('2027-02-10T12:00:00Z');

  it('splits the time left into days, hours and minutes', () => {
    expect(timeUntil(new Date('2027-02-13T16:12:00Z'), now)).toEqual({ days: 3, hours: 4, minutes: 12 });
  });

  it('is exact on a whole number of days', () => {
    expect(timeUntil(new Date('2027-02-12T12:00:00Z'), now)).toEqual({ days: 2, hours: 0, minutes: 0 });
  });

  it('drops the seconds, so the last minute counts as zero until it is over', () => {
    expect(timeUntil(new Date('2027-02-10T12:00:59Z'), now)).toEqual({ days: 0, hours: 0, minutes: 0 });
    expect(timeUntil(new Date('2027-02-10T12:01:00Z'), now)).toEqual({ days: 0, hours: 0, minutes: 1 });
  });

  it('stays at zero after the target has passed', () => {
    expect(timeUntil(new Date('2027-02-09T12:00:00Z'), now)).toEqual({ days: 0, hours: 0, minutes: 0 });
  });
});
