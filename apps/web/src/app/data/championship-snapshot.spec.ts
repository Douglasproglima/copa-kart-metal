import { emptySnapshot } from './championship-snapshot';

describe('emptySnapshot', () => {
  it('has the championship it is given and no stage, driver, result or entry', () => {
    expect(emptySnapshot({ id: 2, name: 'Copa Exemplo' })).toEqual({
      championship: { id: 2, name: 'Copa Exemplo' },
      stages: [],
      drivers: [],
      results: [],
      entries: [],
    });
  });

  it('has no championship when none is current', () => {
    expect(emptySnapshot(null).championship).toBeNull();
  });

  it('gives lists of its own at every call, so one screen cannot change the lists of another', () => {
    expect(emptySnapshot(null).stages).not.toBe(emptySnapshot(null).stages);
  });
});
