import { describeDiscardRule } from './discard-rule';

describe('describeDiscardRule', () => {
  it('explains the discard with the constants of today: the worst stage, after 2 stages', () => {
    expect(describeDiscardRule()).toBe(
      'A pior etapa de cada piloto não entra na soma. Assim, quem faltou ou teve um dia ruim não fica para trás. A Final sempre conta. Isso vale depois de 2 etapas.',
    );
  });

  it('writes the plural when more than one stage is discarded', () => {
    expect(describeDiscardRule(2, 4)).toBe(
      'As 2 piores etapas de cada piloto não entram na soma. Assim, quem faltou ou teve um dia ruim não fica para trás. A Final sempre conta. Isso vale depois de 4 etapas.',
    );
  });

  it('writes the singular "etapa" when the discard starts after one stage', () => {
    expect(describeDiscardRule(1, 1)).toContain('Isso vale depois de 1 etapa.');
  });
});
