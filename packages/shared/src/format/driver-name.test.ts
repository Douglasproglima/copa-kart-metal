import { driverName } from './driver-name';

describe('driverName', () => {
  it('writes the nickname and the first name in parentheses, with a space before it', () => {
    expect(driverName({ nickname: 'Gordinho', firstName: 'Carlos' })).toBe('Gordinho (Carlos)');
  });

  it('writes only the nickname when the driver has no first name', () => {
    expect(driverName({ nickname: 'Gordinho', firstName: null })).toBe('Gordinho');
  });

  it('writes only the first name when the driver has no nickname', () => {
    expect(driverName({ nickname: null, firstName: 'Carlos' })).toBe('Carlos');
  });

  it('keeps a compound first name and accents as they come', () => {
    expect(driverName({ nickname: 'Trovão Cabeludo', firstName: 'Ana Paula' })).toBe('Trovão Cabeludo (Ana Paula)');
  });
});
