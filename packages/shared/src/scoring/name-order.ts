const nameOrder = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

export function compareNames(first: string, second: string): number {
  return nameOrder.compare(first, second);
}
