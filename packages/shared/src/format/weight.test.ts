import { formatWeight } from './weight';

describe('formatWeight', () => {
  it.each([
    [10, '1,0x'],
    [12, '1,2x'],
    [15, '1,5x'],
    [20, '2,0x'],
    [5, '0,5x'],
  ])('writes %i tenths as %s, with the comma of pt-BR', (weightTenths, expected) => {
    expect(formatWeight(weightTenths)).toBe(expected);
  });
});
