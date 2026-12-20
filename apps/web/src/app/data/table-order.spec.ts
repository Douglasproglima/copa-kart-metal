import { orderQueryOf, sortedForTable } from './table-order';

describe('the order of the tables', () => {
  it('writes the order the database read asks for, one key or two', () => {
    expect(orderQueryOf('stages')).toBe('stage_number');
    expect(orderQueryOf('drivers')).toBe('id');
    expect(orderQueryOf('race_results')).toBe('stage_id,driver_id');
    expect(orderQueryOf('stage_entries')).toBe('stage_id,driver_id');
  });

  it('sorts the rows of the copy by the same keys, so the two sources list in the same order', () => {
    const rows = [
      { stage_id: 2, driver_id: 1 },
      { stage_id: 1, driver_id: 9 },
      { stage_id: 1, driver_id: 3 },
    ];
    expect(sortedForTable('race_results', rows)).toEqual([
      { stage_id: 1, driver_id: 3 },
      { stage_id: 1, driver_id: 9 },
      { stage_id: 2, driver_id: 1 },
    ]);
  });

  it('keeps the rows with equal keys in the order they came, and does not change the list it was given', () => {
    const rows = [
      { id: 2, name: 'b' },
      { id: 1, name: 'a1' },
      { id: 1, name: 'a2' },
    ];
    expect(sortedForTable('drivers', rows).map((row) => row.name)).toEqual(['a1', 'a2', 'b']);
    expect(rows.map((row) => row.name)).toEqual(['b', 'a1', 'a2']);
  });
});
