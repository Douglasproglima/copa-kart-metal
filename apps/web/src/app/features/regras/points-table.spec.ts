import { buildPointsTable, WeightedStage } from './points-table';

const stage = (weightTenths: number, overrides: Partial<WeightedStage> = {}): WeightedStage => ({
  status: 'upcoming',
  weightTenths,
  isFinal: false,
  ...overrides,
});

describe('buildPointsTable', () => {
  it('makes one column per distinct weight, in weight order', () => {
    const table = buildPointsTable([stage(15), stage(10), stage(10), stage(12), stage(20)], 3);
    expect(table.columns.map((column) => column.weightTenths)).toEqual([10, 12, 15, 20]);
  });

  it('makes one row per driver of the championship, from the 1st', () => {
    expect(buildPointsTable([stage(10)], 4).positions).toEqual([1, 2, 3, 4]);
  });

  it('takes every value from stagePoints, with the 2027 weights', () => {
    const table = buildPointsTable([stage(10), stage(12), stage(15), stage(18), stage(20, { isFinal: true })], 30);
    const firstAndLast = table.columns.map((column) => [column.pointsByPosition.at(0), column.pointsByPosition.at(-1)]);
    expect(firstAndLast).toEqual([
      [35, 1],
      [42, 1],
      [53, 2],
      [63, 2],
      [70, 2],
    ]);
  });

  it('rounds half up: 2,3 x 25 is 58', () => {
    expect(buildPointsTable([stage(23)], 6).columns[0]?.pointsByPosition.at(5)).toBe(58);
  });

  it('marks the column of the final', () => {
    const table = buildPointsTable([stage(10), stage(20, { isFinal: true })], 2);
    expect(table.columns.map((column) => column.includesFinal)).toEqual([false, true]);
  });

  it('marks no column in a championship without final', () => {
    const table = buildPointsTable([stage(10), stage(12)], 2);
    expect(table.columns.some((column) => column.includesFinal)).toBe(false);
  });

  it('marks a shared column as including the final when the final weighs the same as another stage', () => {
    const table = buildPointsTable([stage(20), stage(20, { isFinal: true })], 2);
    expect(table.columns).toHaveLength(1);
    expect(table.columns[0]?.includesFinal).toBe(true);
  });

  it('leaves out the weight of a cancelled stage', () => {
    const table = buildPointsTable([stage(10), stage(30, { status: 'cancelled' })], 2);
    expect(table.columns.map((column) => column.weightTenths)).toEqual([10]);
  });

  it('has no rows for a championship without drivers, and no columns without stages', () => {
    expect(buildPointsTable([stage(10)], 0).positions).toEqual([]);
    expect(buildPointsTable([], 5).columns).toEqual([]);
  });
});
