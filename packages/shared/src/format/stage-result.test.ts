import { describeStageResult } from './stage-result';

describe('describeStageResult', () => {
  it('writes the position of who completed', () => {
    expect(describeStageResult({ participation: 'completed', position: 3 })).toBe('3º');
  });

  it('says "Não terminou" for who ran and did not complete', () => {
    expect(describeStageResult({ participation: 'not-completed', position: null })).toBe('Não terminou');
  });

  it('says "Faltou" for who has no result in the stage', () => {
    expect(describeStageResult({ participation: 'absent', position: null })).toBe('Faltou');
  });
});
