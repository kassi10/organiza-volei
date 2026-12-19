import { formatarAltura, formatarData, formatarPreco, formatarTelefone } from './formatos';

describe('formatos', () => {
  it('telefone', () => {
    expect(formatarTelefone('+5549999999999')).toBe('(49) 99999-9999');
  });

  it('data, sem mudar de dia pelo fuso', () => {
    expect(formatarData('1995-05-10')).toBe('10/05/1995');
    expect(formatarData('2000-01-01')).toBe('01/01/2000');
  });

  it('altura em metros', () => {
    expect(formatarAltura(178)).toBe('1,78');
    expect(formatarAltura(200)).toBe('2,00');
  });

  it('preço, com centavos só quando existem', () => {
    expect(formatarPreco(2000)).toBe('R$ 20');
    expect(formatarPreco(2050)).toBe('R$ 20,50');
    expect(formatarPreco(100000)).toBe('R$ 1.000');
  });
});
