const TABLE_ORDER = {
  stages: ['stage_number'],
  drivers: ['id'],
  race_results: ['stage_id', 'driver_id'],
  stage_entries: ['stage_id', 'driver_id'],
} as const;

type OrderedTable = keyof typeof TABLE_ORDER;

export function orderQueryOf(table: OrderedTable): string {
  return TABLE_ORDER[table].join(',');
}

export function sortedForTable<Row extends object>(table: OrderedTable, rows: readonly Row[]): Row[] {
  const keys: readonly string[] = TABLE_ORDER[table];
  const valueOf = (row: Row, key: string): number => (row as Record<string, number>)[key];
  return [...rows].sort((first, second) => {
    const differing = keys.find((key) => valueOf(first, key) !== valueOf(second, key));
    return differing === undefined ? 0 : valueOf(first, differing) - valueOf(second, differing);
  });
}
