import { podiumSteps } from './podium';

const driver = (name: string, position: number, total: number) => ({ name, position, total });

const summary = (rows: ReturnType<typeof driver>[]) =>
  podiumSteps(rows).map(({ position, names, total, tied }) => ({ position, names, total, tied }));

describe('podiumSteps', () => {
  it('gives each of the first three positions its own step, with one name, in a clean 1-2-3', () => {
    expect(summary([driver('Ana', 1, 58), driver('Beto', 2, 51), driver('Caio', 3, 47)])).toEqual([
      { position: 1, names: ['Ana'], total: 58, tied: false },
      { position: 2, names: ['Beto'], total: 51, tied: false },
      { position: 3, names: ['Caio'], total: 47, tied: false },
    ]);
  });

  it('puts two drivers who tie for 1st on the same step, and leaves the 2nd empty, in 1-1-3', () => {
    expect(summary([driver('Beto', 1, 58), driver('Ana', 1, 58), driver('Caio', 3, 47)])).toEqual([
      { position: 1, names: ['Ana', 'Beto'], total: 58, tied: true },
      { position: 3, names: ['Caio'], total: 47, tied: false },
    ]);
  });

  it('leaves the 3rd empty when two drivers tie for 2nd, in 1-2-2', () => {
    expect(summary([driver('Ana', 1, 58), driver('Caio', 2, 51), driver('Beto', 2, 51)])).toEqual([
      { position: 1, names: ['Ana'], total: 58, tied: false },
      { position: 2, names: ['Beto', 'Caio'], total: 51, tied: true },
    ]);
  });

  it('has only the 1st step when three drivers tie for 1st, in 1-1-1', () => {
    expect(summary([driver('Caio', 1, 58), driver('Ana', 1, 58), driver('Beto', 1, 58)])).toEqual([
      { position: 1, names: ['Ana', 'Beto', 'Caio'], total: 58, tied: true },
    ]);
  });

  it('keeps every driver who tied for 3rd, and nobody from the 4th down, in 1-2-3-3', () => {
    expect(
      summary([driver('Ana', 1, 58), driver('Beto', 2, 51), driver('Duda', 3, 47), driver('Caio', 3, 47)]),
    ).toEqual([
      { position: 1, names: ['Ana'], total: 58, tied: false },
      { position: 2, names: ['Beto'], total: 51, tied: false },
      { position: 3, names: ['Caio', 'Duda'], total: 47, tied: true },
    ]);
  });

  it('leaves out whoever is from the 4th place down', () => {
    expect(summary([driver('Ana', 1, 58), driver('Beto', 4, 40)])).toEqual([
      { position: 1, names: ['Ana'], total: 58, tied: false },
    ]);
  });

  it('sorts the names alphabetically as the screen writes them, ignoring case and accents', () => {
    const names = podiumSteps([driver('Zé', 1, 9), driver('álvaro', 1, 9), driver('Bia', 1, 9)])[0].names;
    expect(names).toEqual(['álvaro', 'Bia', 'Zé']);
  });

  it('does not limit the number of drivers in a tie', () => {
    const rows = Array.from({ length: 8 }, (_, index) => driver(`Piloto ${String(index)}`, 1, 10));
    expect(podiumSteps(rows)[0].names).toHaveLength(8);
  });

  it('returns nothing when there are no drivers', () => {
    expect(podiumSteps([])).toEqual([]);
  });
});
