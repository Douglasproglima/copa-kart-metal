import { completed, discardedNumbersOf, driver, grossTotalOf, notCompleted, stage } from './builders.test-support';
import { computeStandings, standingsUpTo } from './standings';
import type { RaceResultInput, StageInput, StandingRow } from './types';

const STAGES_OF_2027: readonly StageInput[] = [
  stage(1, { weightTenths: 10 }),
  stage(2, { weightTenths: 10 }),
  stage(3, { weightTenths: 12 }),
  stage(4, { weightTenths: 12 }),
  stage(5, { weightTenths: 15 }),
  stage(6, { weightTenths: 18 }),
  stage(7, { weightTenths: 20, isFinal: true }),
];

function resultsFromPositions(driverId: string, positions: readonly number[]): readonly RaceResultInput[] {
  return positions.map((position, index) => completed(driverId, index + 1, position));
}

function rowOf(rows: readonly StandingRow[], driverId: string): StandingRow {
  const row = rows.find((candidate) => candidate.driverId === driverId);
  if (!row) {
    throw new Error(`no row for ${driverId}`);
  }
  return row;
}

describe('computeStandings with the example of the regulation', () => {
  const standings = computeStandings({
    stages: STAGES_OF_2027,
    drivers: [driver('A'), driver('B')],
    results: [
      ...resultsFromPositions('A', [1, 1, 2, 3, 12, 15, 10]),
      ...resultsFromPositions('B', [15, 12, 10, 8, 4, 3, 2]),
    ],
  });

  it('gives driver A 244 gross and 215 with the discard, dropping stage 5 on the tie with stage 6', () => {
    const rowA = rowOf(standings.rows, 'A');
    expect(rowA.stageScores.map((score) => score.total)).toEqual([35, 35, 38, 36, 29, 29, 42]);
    expect(grossTotalOf(rowA)).toBe(244);
    expect(rowA).toMatchObject({ total: 215 });
    expect(discardedNumbersOf(rowA)).toEqual([5]);
  });

  it('gives driver B 248 gross and 232 with the discard, dropping stage 1', () => {
    const rowB = rowOf(standings.rows, 'B');
    expect(rowB.stageScores.map((score) => score.total)).toEqual([16, 19, 25, 28, 42, 54, 64]);
    expect(grossTotalOf(rowB)).toBe(248);
    expect(rowB).toMatchObject({ total: 232 });
    expect(discardedNumbersOf(rowB)).toEqual([1]);
  });

  it('puts B ahead of A and marks the discard as active', () => {
    expect(standings.rows.map((row) => [row.driverId, row.position])).toEqual([
      ['B', 1],
      ['A', 2],
    ]);
    expect(standings.discardActive).toBe(true);
  });

  it('flags the discarded stage in the stage scores of each driver', () => {
    const discardedStages = rowOf(standings.rows, 'A')
      .stageScores.filter((score) => score.discarded)
      .map((score) => score.stageNumber);
    expect(discardedStages).toEqual([5]);
  });
});

describe('computeStandings, which stages count', () => {
  it('ignores upcoming and cancelled stages even when a result was launched', () => {
    const standings = computeStandings({
      stages: [stage(1), stage(2, { status: 'upcoming' }), stage(3, { status: 'cancelled' })],
      drivers: [driver('A')],
      results: [completed('A', 1, 1), completed('A', 2, 1), completed('A', 3, 1)],
    });
    expect(grossTotalOf(standings.rows[0])).toBe(35);
    expect(standings.rows[0]).toMatchObject({ total: 35 });
    expect(standings.rows[0].stageScores).toHaveLength(1);
  });

  it('does not activate the discard with one finished stage', () => {
    const standings = computeStandings({
      stages: [stage(1)],
      drivers: [driver('A')],
      results: [completed('A', 1, 1)],
    });
    expect(standings.discardActive).toBe(false);
    expect(grossTotalOf(standings.rows[0])).toBe(35);
    expect(standings.rows[0]).toMatchObject({ total: 35 });
    expect(discardedNumbersOf(standings.rows[0])).toEqual([]);
  });

  it('does not count a cancelled stage toward the minimum for the discard', () => {
    const standings = computeStandings({
      stages: [stage(1), stage(2, { status: 'cancelled' })],
      drivers: [driver('A')],
      results: [completed('A', 1, 1)],
    });
    expect(standings.discardActive).toBe(false);
  });

  it('keeps the discarded bonus out of the total together with the stage', () => {
    const standings = computeStandings({
      stages: [stage(1), stage(2)],
      drivers: [driver('A')],
      results: [{ ...notCompleted('A', 1), pole: true }, completed('A', 2, 1)],
    });
    expect(grossTotalOf(standings.rows[0])).toBe(37);
    expect(standings.rows[0]).toMatchObject({ total: 35 });
    expect(discardedNumbersOf(standings.rows[0])).toEqual([1]);
  });

  it('keeps a driver who left in the standings, scoring zero in the next stages', () => {
    const standings = computeStandings({
      stages: [stage(1), stage(2), stage(3)],
      drivers: [driver('stays'), driver('left')],
      results: [completed('left', 1, 1), completed('stays', 1, 2), completed('stays', 2, 1), completed('stays', 3, 1)],
    });
    const left = rowOf(standings.rows, 'left');
    expect(left.stageScores.map((score) => score.total)).toEqual([35, 0, 0]);
    expect(left.position).toBe(2);
  });
});

describe('computeStandings, the size of the championship', () => {
  it('ranks 35 drivers, giving 1 point from the 30th place on', () => {
    const drivers = Array.from({ length: 35 }, (_, index) => driver(`driver-${String(index + 1)}`));
    const results = drivers.map((current, index) => completed(current.id, 1, index + 1));
    const standings = computeStandings({ stages: [stage(1)], drivers, results });
    expect(standings.rows).toHaveLength(35);
    expect(standings.rows.map((row) => row.position)).toEqual(drivers.map((_, index) => index + 1));
    expect(standings.rows.slice(29).map((row) => row.total)).toEqual(Array.from({ length: 6 }, () => 1));
  });

  it('works with 4 stages and a Final in the middle, which is never discarded', () => {
    const standings = computeStandings({
      stages: [stage(1), stage(2, { isFinal: true, weightTenths: 20 }), stage(3), stage(4)],
      drivers: [driver('A'), driver('B')],
      results: [...resultsFromPositions('A', [1, 2, 1, 2]), ...resultsFromPositions('B', [2, 1, 2, 1])],
    });
    expect(grossTotalOf(rowOf(standings.rows, 'A'))).toBe(166);
    expect(rowOf(standings.rows, 'A')).toMatchObject({ total: 134 });
    expect(discardedNumbersOf(rowOf(standings.rows, 'A'))).toEqual([4]);
    expect(grossTotalOf(rowOf(standings.rows, 'B'))).toBe(169);
    expect(rowOf(standings.rows, 'B')).toMatchObject({ total: 137 });
    expect(discardedNumbersOf(rowOf(standings.rows, 'B'))).toEqual([1]);
    expect(standings.rows.map((row) => row.driverId)).toEqual(['B', 'A']);
  });

  it('keeps the Final even when it is the worst stage of a driver, who did not complete it', () => {
    const standings = computeStandings({
      stages: [stage(1), stage(2, { isFinal: true }), stage(3), stage(4)],
      drivers: [driver('A')],
      results: [completed('A', 1, 1), notCompleted('A', 2), completed('A', 3, 1), completed('A', 4, 1)],
    });
    const finalScore = standings.rows[0].stageScores.find((score) => score.isFinal);
    expect(finalScore).toMatchObject({ total: 0, discarded: false });
    expect(grossTotalOf(standings.rows[0])).toBe(105);
    expect(standings.rows[0]).toMatchObject({ total: 70 });
    expect(discardedNumbersOf(standings.rows[0])).toEqual([1]);
  });

  it('works without a Final', () => {
    const standings = computeStandings({
      stages: [stage(1), stage(2)],
      drivers: [driver('A'), driver('B')],
      results: [completed('A', 1, 1), completed('B', 1, 2), completed('B', 2, 1), completed('A', 2, 2)],
    });
    expect(standings.rows.map((row) => row.total)).toEqual([35, 35]);
    expect(standings.rows.map((row) => row.driverId)).toEqual(['B', 'A']);
  });
});

describe('computeStandings, the disqualified driver', () => {
  it('launched in last place among 8 Copa drivers, scores the points of the 8th place and stays ahead of who did not complete', () => {
    const drivers = [
      ...Array.from({ length: 8 }, (_, index) => driver(`driver-${String(index + 1)}`)),
      driver('did-not-complete'),
    ];
    const results = [
      ...Array.from({ length: 8 }, (_, index) => completed(`driver-${String(index + 1)}`, 1, index + 1)),
      notCompleted('did-not-complete', 1),
    ];
    const standings = computeStandings({ stages: [stage(1)], drivers, results });
    expect(rowOf(standings.rows, 'driver-8')).toMatchObject({ total: 23, position: 8 });
    expect(rowOf(standings.rows, 'did-not-complete')).toMatchObject({ total: 0, position: 9 });
  });

  it('launched in last place among 35 Copa drivers, scores the minimum of 1 point', () => {
    const drivers = Array.from({ length: 35 }, (_, index) => driver(`driver-${String(index + 1)}`));
    const results = drivers.map((current, index) => completed(current.id, 1, index + 1));
    const standings = computeStandings({ stages: [stage(1)], drivers, results });
    expect(rowOf(standings.rows, 'driver-35').total).toBe(1);
  });
});

describe('standingsUpTo', () => {
  const input = {
    stages: [stage(1), stage(2), stage(3)],
    drivers: [driver('A'), driver('B')],
    results: [
      completed('A', 1, 1),
      completed('B', 1, 2),
      completed('B', 2, 1),
      completed('A', 2, 2),
      completed('B', 3, 1),
      completed('A', 3, 2),
    ],
  };

  it('ignores the stages with a higher number', () => {
    const standings = standingsUpTo(input, 1);
    expect(standings.rows.map((row) => [row.driverId, row.total])).toEqual([
      ['A', 35],
      ['B', 32],
    ]);
  });

  it('matches computeStandings when the stage number is the last one', () => {
    expect(standingsUpTo(input, 3)).toEqual(computeStandings(input));
  });
});
