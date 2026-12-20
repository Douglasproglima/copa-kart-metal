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

  it('says the driver was absent, with no position and no bonus, when there is no result', () => {
    expect(scoreStage(stage(2), undefined)).toMatchObject({
      stageNumber: 2,
      participation: 'absent',
      position: null,
      pole: false,
      fastestLap: false,
    });
  });

  it('says the driver completed, with the position and both bonuses', () => {
    const score = scoreStage(stage(1), { ...completed('a', 1, 3), pole: true, fastestLap: true });
    expect(score).toMatchObject({ participation: 'completed', position: 3, pole: true, fastestLap: true });
  });

  it('says the driver did not complete, with no position, and keeps the pole of who did not complete', () => {
    const score = scoreStage(stage(1), { ...notCompleted('a', 1), pole: true });
    expect(score).toMatchObject({ participation: 'not-completed', position: null, pole: true, fastestLap: false });
  });

  it('does not report a fastest lap for a driver who did not complete', () => {
    const score = scoreStage(stage(1), { ...notCompleted('a', 1), fastestLap: true });
    expect(score.fastestLap).toBe(false);
  });
});
