export function choosePlural(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}

export function countOf(count: number, singular: string, plural: string): string {
  return `${String(count)} ${choosePlural(count, singular, plural)}`;
}
