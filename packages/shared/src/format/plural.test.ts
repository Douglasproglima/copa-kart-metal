import { choosePlural, countOf } from './plural';

describe('choosePlural', () => {
  it('picks the singular for exactly one', () => {
    expect(choosePlural(1, 'etapa', 'etapas')).toBe('etapa');
  });

  it.each([0, 2, 7, 21])('picks the plural for %i', (count) => {
    expect(choosePlural(count, 'etapa', 'etapas')).toBe('etapas');
  });
});

describe('countOf', () => {
  it('writes the number and the singular for exactly one', () => {
    expect(countOf(1, 'ponto', 'pontos')).toBe('1 ponto');
  });

  it.each([0, 2, 25])('writes the number and the plural for %i', (count) => {
    expect(countOf(count, 'ponto', 'pontos')).toBe(`${String(count)} pontos`);
  });
});
