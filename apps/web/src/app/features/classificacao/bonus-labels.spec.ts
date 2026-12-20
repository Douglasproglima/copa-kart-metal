import { bonusLabels } from './bonus-labels';

describe('bonusLabels', () => {
  it.each([
    [{ pole: false, fastestLap: false }, []],
    [{ pole: true, fastestLap: false }, ['Pole +2']],
    [{ pole: false, fastestLap: true }, ['Volta mais rápida +2']],
    [{ pole: true, fastestLap: true }, ['Pole +2', 'Volta mais rápida +2']],
  ])('writes the bonuses of %j', (flags, expected) => {
    expect(bonusLabels(flags)).toEqual(expected);
  });
});
