import { stage } from './builders.test-support';
import { isDiscardActive, selectDiscardedStageNumbers } from './discard';
import type { ScoredStage } from './types';

function scored(stageNumber: number, total: number, isFinal = false): ScoredStage {
  return {
    stageNumber,
    isFinal,
    participation: 'completed',
    position: 1,
    pole: false,
    fastestLap: false,
    positionPoints: total,
    bonusPoints: 0,
    total,
  };
}

describe('isDiscardActive', () => {
  it('is not active with one finished stage', () => {
    expect(isDiscardActive([stage(1)])).toBe(false);
  });

  it('is active with two finished stages that are not the Final', () => {
    expect(isDiscardActive([stage(1), stage(2)])).toBe(true);
  });

  it('does not count the Final toward the minimum', () => {
    expect(isDiscardActive([stage(1), stage(2, { isFinal: true })])).toBe(false);
  });
});

describe('selectDiscardedStageNumbers', () => {
  it('discards the stage with the lowest total', () => {
    expect(selectDiscardedStageNumbers([scored(1, 30), scored(2, 10), scored(3, 20)])).toEqual([2]);
  });

  it('discards the lowest-numbered stage when totals are equal', () => {
    expect(selectDiscardedStageNumbers([scored(3, 20), scored(1, 20), scored(2, 40)])).toEqual([1]);
  });

  it('never discards the Final, even when it has the lowest total', () => {
    expect(selectDiscardedStageNumbers([scored(1, 30), scored(2, 20), scored(3, 1, true)])).toEqual([2]);
  });

  it('discards an absence first, because it counts zero', () => {
    expect(selectDiscardedStageNumbers([scored(1, 25), scored(2, 0), scored(3, 20)])).toEqual([2]);
  });
});
