import { emptyChampionshipData } from './empty-championship-data';

describe('emptyChampionshipData', () => {
  it('has the championship it is given and no stage, driver, result or entry', () => {
    expect(emptyChampionshipData({ id: 2, name: 'Copa Exemplo' })).toEqual({
      championship: { id: 2, name: 'Copa Exemplo' },
      stages: [],
      drivers: [],
      results: [],
      entries: [],
    });
  });

  it('has no championship when none is current', () => {
    expect(emptyChampionshipData(null).championship).toBeNull();
  });

  it('gives lists of its own at every call, so one screen cannot change the lists of another', () => {
    expect(emptyChampionshipData(null).stages).not.toBe(emptyChampionshipData(null).stages);
  });
});
