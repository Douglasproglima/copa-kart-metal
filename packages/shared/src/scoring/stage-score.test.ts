import { completed, notCompleted, stage } from './builders.test-support';
import { scoreStage } from './stage-score';

describe('scoreStage', () => {
  it('scores zero for a driver without a result in the stage', () => {
    const score = scoreStage(stage(1), undefined);
    expect(score).toMatchObject({ positionPoints: 0, bonusPoints: 0, total: 0 });
  });

  it('scores the position points with the weight of the stage', () => {
    const score = scoreStage(stage(1, { weightTenths: 12 }), completed('a', 1, 1));
    expect(score).toMatchObject({ positionPoints: 42, bonusPoints: 0, total: 42 });
  });

  it('scores zero for a driver who did not complete', () => {
    const score = scoreStage(stage(1), notCompleted('a', 1));
    expect(score.total).toBe(0);
  });

  it('adds the pole bonus even when the driver did not complete', () => {
    const score = scoreStage(stage(1), { ...notCompleted('a', 1), pole: true });
    expect(score).toMatchObject({ positionPoints: 0, bonusPoints: 2, total: 2 });
  });

  it('does not add the fastest lap bonus when the driver did not complete', () => {
    const score = scoreStage(stage(1), { ...notCompleted('a', 1), fastestLap: true });
    expect(score.bonusPoints).toBe(0);
  });

  it('adds both bonuses after the weighted position points, without weight', () => {
    const score = scoreStage(stage(1, { weightTenths: 20 }), { ...completed('a', 1, 1), pole: true, fastestLap: true });
    expect(score).toMatchObject({ positionPoints: 70, bonusPoints: 4, total: 74 });
  });

  it('gives a disqualified driver launched in last place the points of that position', () => {
    const score = scoreStage(stage(1), completed('a', 1, 30));
    expect(score.positionPoints).toBe(1);
  });
});
