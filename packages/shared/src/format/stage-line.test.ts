import type { StageScore } from '../scoring/types';
import { describeStageScore } from './stage-line';

const base: StageScore = {
  stageNumber: 3,
  isFinal: false,
  participation: 'completed',
  position: 1,
  pole: false,
  fastestLap: false,
  positionPoints: 42,
  bonusPoints: 0,
  total: 42,
  discarded: false,
};

describe('describeStageScore', () => {
  it('says the stage, the position and the points of a driver who completed', () => {
    expect(describeStageScore(base)).toBe('Etapa 3 · 1º · 42 pts');
  });

  it('counts the bonus inside the points', () => {
    expect(describeStageScore({ ...base, position: 2, pole: true, bonusPoints: 2, total: 40 })).toBe(
      'Etapa 3 · 2º · 40 pts',
    );
  });

  it('says "Não completou" when the driver ran and did not complete, with the pole points', () => {
    expect(
      describeStageScore({
        ...base,
        participation: 'not-completed',
        position: null,
        pole: true,
        positionPoints: 0,
        bonusPoints: 2,
        total: 2,
      }),
    ).toBe('Etapa 3 · Não completou · 2 pts');
  });

  it('says "Faltou" when the driver has no result in the stage', () => {
    expect(describeStageScore({ ...base, participation: 'absent', position: null, positionPoints: 0, total: 0 })).toBe(
      'Etapa 3 · Faltou · 0 pts',
    );
  });
});
