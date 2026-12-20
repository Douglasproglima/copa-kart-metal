import { completed, driver, stage } from './builders.test-support';
import { computeStandings } from './standings';
import { standingsWithChange } from './standings-change';

describe('standingsWithChange', () => {
  const drivers = [driver('A'), driver('B'), driver('C')];

  it('has no change at all while no stage is finished', () => {
    const standings = standingsWithChange({ stages: [stage(1, { status: 'upcoming' })], drivers, results: [] });
    expect(standings.rows.map((row) => row.change)).toEqual([null, null, null]);
  });

  it('has no change at all after the first finished stage', () => {
    const standings = standingsWithChange({
      stages: [stage(1)],
      drivers,
      results: [completed('A', 1, 1), completed('B', 1, 2), completed('C', 1, 3)],
    });
    expect(standings.rows.map((row) => row.change)).toEqual([null, null, null]);
  });

  it('compares with the standings after the previous finished stage: up, down and the same', () => {
    const standings = standingsWithChange({
      stages: [stage(1), stage(2)],
      drivers,
      results: [
        completed('A', 1, 1),
        completed('B', 1, 2),
        completed('C', 1, 3),
        completed('C', 2, 1),
        completed('A', 2, 2),
        completed('B', 2, 3),
      ],
    });
    expect(standings.rows.map((row) => [row.driverId, row.position, row.change])).toEqual([
      ['A', 1, 0],
      ['C', 2, 1],
      ['B', 3, -1],
    ]);
  });

  it('compares across a cancelled stage, which is neither the previous one nor part of the standings', () => {
    const standings = standingsWithChange({
      stages: [stage(1), stage(2, { status: 'cancelled' }), stage(3)],
      drivers,
      results: [
        completed('A', 1, 1),
        completed('B', 1, 2),
        completed('C', 1, 3),
        completed('C', 3, 1),
        completed('B', 3, 2),
        completed('A', 3, 3),
      ],
    });
    expect(standings.rows.map((row) => [row.driverId, row.change])).toEqual([
      ['C', 2],
      ['A', -1],
      ['B', -1],
    ]);
  });

  it('keeps the discard flag of the current standings', () => {
    const standings = standingsWithChange({
      stages: [stage(1), stage(2)],
      drivers,
      results: [completed('A', 1, 1), completed('A', 2, 1)],
    });
    expect(standings.discardActive).toBe(true);
  });

  it('gives the same result with the current standings passed in as it gives when it computes them itself', () => {
    const input = {
      stages: [stage(1), stage(2)],
      drivers,
      results: [
        completed('A', 1, 1),
        completed('B', 1, 2),
        completed('C', 1, 3),
        completed('C', 2, 1),
        completed('A', 2, 2),
        completed('B', 2, 3),
      ],
    };
    expect(standingsWithChange(input, computeStandings(input))).toEqual(standingsWithChange(input));
  });
});
