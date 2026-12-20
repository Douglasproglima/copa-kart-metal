import { completed, driver, notCompleted, stage } from './builders.test-support';
import { stageRanking } from './stage-ranking';

describe('stageRanking', () => {
  const stages = [stage(1, { weightTenths: 12 }), stage(2, { status: 'cancelled' })];
  const drivers = [driver('A'), driver('B'), driver('C'), driver('D'), driver('E')];
  const results = [
    { ...completed('B', 1, 2), pole: true },
    { ...completed('A', 1, 1), fastestLap: true },
    { ...notCompleted('D', 1), pole: true },
    notCompleted('C', 1),
    completed('A', 2, 1),
  ];
  const ranking = stageRanking({ stages, drivers, results }, 1);

  it('lists the drivers who completed first, by position, with the weighted points and the bonus', () => {
    expect(ranking.slice(0, 2)).toEqual([
      {
        driverId: 'A',
        name: 'A',
        participation: 'completed',
        position: 1,
        points: 44,
        pole: false,
        fastestLap: true,
      },
      {
        driverId: 'B',
        name: 'B',
        participation: 'completed',
        position: 2,
        points: 40,
        pole: true,
        fastestLap: false,
      },
    ]);
  });

  it('lists after them who did not complete, the pole bonus first, then by name, including who has no row', () => {
    expect(ranking.slice(2).map((row) => [row.driverId, row.position, row.points])).toEqual([
      ['D', null, 2],
      ['C', null, 0],
      ['E', null, 0],
    ]);
  });

  it('says who did not complete and who has no row at all, so the screen can tell "Não terminou" from "Faltou"', () => {
    expect(ranking.slice(2).map((row) => [row.driverId, row.participation])).toEqual([
      ['D', 'not-completed'],
      ['C', 'not-completed'],
      ['E', 'absent'],
    ]);
  });

  it('lists the ones who did not complete in the alphabetical order of the screen, numbers as numbers', () => {
    const rows = stageRanking(
      { stages: [stage(1)], drivers: [driver('Piloto 10'), driver('Piloto 2')], results: [] },
      1,
    );
    expect(rows.map((row) => row.name)).toEqual(['Piloto 2', 'Piloto 10']);
  });

  it('does not credit the fastest lap to a driver who did not complete', () => {
    const rows = stageRanking(
      { stages, drivers: [driver('A')], results: [{ ...notCompleted('A', 1), fastestLap: true }] },
      1,
    );
    expect(rows[0].fastestLap).toBe(false);
  });

  it('is empty for a stage that is not finished or does not exist', () => {
    expect(stageRanking({ stages, drivers, results }, 2)).toEqual([]);
    expect(stageRanking({ stages, drivers, results }, 9)).toEqual([]);
  });
});
