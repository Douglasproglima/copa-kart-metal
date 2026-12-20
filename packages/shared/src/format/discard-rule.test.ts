import { describeDiscardedStages, describeDiscardPurpose, describeDiscardRule } from './discard-rule';

describe('describeDiscardRule', () => {
  it('explains the discard with the constants of today: the worst stage, after 2 stages', () => {
    expect(describeDiscardRule()).toBe(
      'A pior etapa de cada piloto não entra na soma. Assim, quem faltou ou teve um dia ruim não fica para trás. A Final sempre conta. Isso vale depois de 2 etapas.',
    );
  });

  it('names who is left out', () => {
    expect(describeDiscardedStages()).toBe('A pior etapa de cada piloto não entra');
  });

  it('gives the purpose alone, which the rules screen and the full rule share', () => {
    expect(describeDiscardPurpose()).toBe(
      'A pior etapa de cada piloto não entra na soma. Assim, quem faltou ou teve um dia ruim não fica para trás.',
    );
    expect(describeDiscardRule().startsWith(describeDiscardPurpose())).toBe(true);
  });
});
