import type { StageStatus } from '../scoring/stage-status';
import { isChampionshipOver } from './championship-over';

const stagesWith = (...statuses: StageStatus[]) => statuses.map((status) => ({ status }));

describe('isChampionshipOver', () => {
  it.each([
    ['there is no stage', []],
    ['every stage is still ahead', ['upcoming', 'upcoming']],
    ['one stage is finished and another is still ahead', ['finished', 'upcoming']],
    [
      'the only finished stage is followed by a cancelled one and an upcoming one',
      ['finished', 'cancelled', 'upcoming'],
    ],
    ['every stage was cancelled, so nobody ran', ['cancelled', 'cancelled']],
  ] as const)('is not over when %s', (_, statuses) => {
    expect(isChampionshipOver(stagesWith(...statuses))).toBe(false);
  });

  it.each([
    ['every stage is finished', ['finished', 'finished']],
    ['the last stage was cancelled after the others finished', ['finished', 'finished', 'cancelled']],
    ['a single stage is finished and the rest is cancelled', ['cancelled', 'finished']],
  ] as const)('is over when %s', (_, statuses) => {
    expect(isChampionshipOver(stagesWith(...statuses))).toBe(true);
  });

  it('does not depend on the championship having a Final', () => {
    const withFinal = [
      { status: 'finished' as const, isFinal: false },
      { status: 'cancelled' as const, isFinal: true },
    ];
    const withoutFinal = [{ status: 'finished' as const, isFinal: false }];
    expect(isChampionshipOver(withFinal)).toBe(true);
    expect(isChampionshipOver(withoutFinal)).toBe(true);
  });
});
