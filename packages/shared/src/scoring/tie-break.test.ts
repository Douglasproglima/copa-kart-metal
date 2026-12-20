import { completed, discardedNumbersOf, driver, notCompleted, stage } from './builders.test-support';
import { computeStandings } from './standings';
import type { DriverInput, RaceResultInput, StageInput, StandingRow } from './types';

function orderOf(rows: readonly StandingRow[]): readonly string[] {
  return rows.map((row) => row.driverId);
}

function rankStandings(
  stages: readonly StageInput[],
  drivers: readonly DriverInput[],
  results: readonly RaceResultInput[],
) {
  return computeStandings({ stages, drivers, results });
}

describe('tie-break criteria, each one deciding alone', () => {
  it('1. the driver with more wins is ahead', () => {
    const standings = rankStandings(
      [stage(1), stage(2, { isFinal: true })],
      [driver('no-win'), driver('winner')],
      [completed('winner', 1, 1), completed('winner', 2, 30), completed('no-win', 1, 2), completed('no-win', 2, 27)],
    );
    expect(standings.rows.map((row) => row.total)).toEqual([36, 36]);
    expect(orderOf(standings.rows)).toEqual(['winner', 'no-win']);
  });

  it('2. with the same wins, the driver with more second places is ahead, then more third places', () => {
    const standings = rankStandings(
      [stage(1), stage(2, { isFinal: true })],
      [driver('thirds'), driver('second')],
      [completed('second', 1, 2), completed('second', 2, 8), completed('thirds', 1, 3), completed('thirds', 2, 6)],
    );
    expect(standings.rows.map((row) => row.total)).toEqual([55, 55]);
    expect(orderOf(standings.rows)).toEqual(['second', 'thirds']);
  });

  it('2. goes on to the third place when wins and second places are equal', () => {
    const standings = rankStandings(
      [stage(1), stage(2, { isFinal: true })],
      [driver('two-fourths'), driver('third-and-fifth')],
      [
        completed('third-and-fifth', 1, 3),
        completed('third-and-fifth', 2, 5),
        completed('two-fourths', 1, 4),
        completed('two-fourths', 2, 4),
      ],
    );
    expect(standings.rows.map((row) => row.total)).toEqual([56, 56]);
    expect(orderOf(standings.rows)).toEqual(['third-and-fifth', 'two-fourths']);
  });

  it('2. goes on down to a low position, up to the last place launched in the championship', () => {
    const standings = rankStandings(
      [stage(1), stage(2, { isFinal: true })],
      [driver('tenth-and-eleventh'), driver('ninth-and-twelfth')],
      [
        completed('ninth-and-twelfth', 1, 9),
        completed('ninth-and-twelfth', 2, 12),
        completed('tenth-and-eleventh', 1, 10),
        completed('tenth-and-eleventh', 2, 11),
      ],
    );
    expect(standings.rows.map((row) => row.total)).toEqual([41, 41]);
    expect(orderOf(standings.rows)).toEqual(['ninth-and-twelfth', 'tenth-and-eleventh']);
  });

  it('3. the Final decides before the most recent stage, when the Final is not the last stage', () => {
    const standings = rankStandings(
      [stage(1), stage(2, { isFinal: true }), stage(3), stage(4)],
      [driver('late-strong'), driver('final-strong')],
      [
        completed('final-strong', 2, 3),
        completed('final-strong', 4, 6),
        completed('late-strong', 2, 6),
        completed('late-strong', 4, 3),
      ],
    );
    expect(standings.rows.map((row) => row.total)).toEqual([55, 55]);
    expect(orderOf(standings.rows)).toEqual(['final-strong', 'late-strong']);
  });

  it('1. counts the wins of every finished stage, including the stage that was discarded', () => {
    const standings = rankStandings(
      [stage(1, { weightTenths: 1 }), stage(2)],
      [driver('no-win'), driver('win-in-discarded')],
      [
        completed('win-in-discarded', 1, 1),
        { ...completed('win-in-discarded', 2, 4), pole: true },
        completed('no-win', 1, 2),
        completed('no-win', 2, 3),
      ],
    );
    expect(standings.rows.map((row) => row.total)).toEqual([30, 30]);
    expect(standings.rows.map(discardedNumbersOf)).toEqual([[1], [1]]);
    expect(orderOf(standings.rows)).toEqual(['win-in-discarded', 'no-win']);
  });

  it('4. without a Final, the Final criterion is skipped and the most recent stage decides', () => {
    const standings = rankStandings(
      [stage(1), stage(2)],
      [driver('older'), driver('recent')],
      [completed('older', 1, 3), completed('older', 2, 4), completed('recent', 1, 4), completed('recent', 2, 3)],
    );
    expect(standings.rows.map((row) => row.total)).toEqual([30, 30]);
    expect(orderOf(standings.rows)).toEqual(['recent', 'older']);
  });

  it('4. a driver who completed the latest stage is ahead of one who did not, and the others go back a stage', () => {
    const standings = rankStandings(
      [stage(1), stage(2), stage(3)],
      [driver('stage-1'), driver('stage-2'), driver('stage-3')],
      [completed('stage-1', 1, 5), completed('stage-2', 2, 5), completed('stage-3', 3, 5)],
    );
    expect(standings.rows.map((row) => row.total)).toEqual([26, 26, 26]);
    expect(orderOf(standings.rows)).toEqual(['stage-3', 'stage-2', 'stage-1']);
    expect(standings.rows.map((row) => row.position)).toEqual([1, 2, 3]);
  });
});

describe('tie-break by draw order', () => {
  const stages = [stage(1), stage(2)];
  const results: readonly RaceResultInput[] = [
    completed('leader', 1, 1),
    completed('leader', 2, 1),
    { ...notCompleted('first', 1), pole: true },
    { ...notCompleted('second', 2), pole: true },
    completed('last', 1, 30),
  ];

  it('leaves tied drivers in the same position when none has a draw order, and skips the next position', () => {
    const standings = rankStandings(
      stages,
      [driver('leader'), driver('first'), driver('second'), driver('last')],
      results,
    );
    expect(standings.rows.map((row) => [row.driverId, row.position, row.tied])).toEqual([
      ['leader', 1, false],
      ['first', 2, true],
      ['second', 2, true],
      ['last', 4, false],
    ]);
  });

  it('leaves them tied while only one of them has a draw order', () => {
    const standings = rankStandings(
      stages,
      [driver('leader'), driver('first', 1), driver('second'), driver('last')],
      results,
    );
    expect(standings.rows.slice(1, 3).map((row) => [row.position, row.tied])).toEqual([
      [2, true],
      [2, true],
    ]);
  });

  it('puts the lower draw order ahead when both have one', () => {
    const standings = rankStandings(
      stages,
      [driver('leader'), driver('first', 2), driver('second', 1), driver('last')],
      results,
    );
    expect(standings.rows.map((row) => [row.driverId, row.position, row.tied])).toEqual([
      ['leader', 1, false],
      ['second', 2, false],
      ['first', 3, false],
      ['last', 4, false],
    ]);
  });

  it('does not use the draw order of drivers who were not tied', () => {
    const standings = rankStandings(
      stages,
      [driver('leader', 9), driver('first'), driver('second'), driver('last', 1)],
      results,
    );
    expect(orderOf(standings.rows)[0]).toBe('leader');
    expect(orderOf(standings.rows)[3]).toBe('last');
  });
});
