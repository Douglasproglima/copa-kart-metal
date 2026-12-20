import { compareNames } from './name-order';

describe('compareNames', () => {
  it('puts the names in alphabetical order, the way the screen reads them', () => {
    expect(['Zeca', 'Ana Paula', 'Beto (Carlos)'].sort(compareNames)).toEqual(['Ana Paula', 'Beto (Carlos)', 'Zeca']);
  });

  it('does not tell accents and capitals apart in the order', () => {
    expect(compareNames('Álvaro', 'alvaro')).toBe(0);
    expect(['Zé', 'ana', 'Édson'].sort(compareNames)).toEqual(['ana', 'Édson', 'Zé']);
  });

  it('reads the numbers as numbers, so Piloto 2 comes before Piloto 10', () => {
    expect(['Piloto 10', 'Piloto 2'].sort(compareNames)).toEqual(['Piloto 2', 'Piloto 10']);
  });
});
