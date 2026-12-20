import { choosePlural } from './plural';

describe('choosePlural', () => {
  it('picks the singular for exactly one', () => {
    expect(choosePlural(1, 'etapa', 'etapas')).toBe('etapa');
  });

  it.each([0, 2, 7, 21])('picks the plural for %i', (count) => {
    expect(choosePlural(count, 'etapa', 'etapas')).toBe('etapas');
  });
});
