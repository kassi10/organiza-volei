import { lerPreco } from './preco.js';

describe('lerPreco (RN-10)', () => {
  it.each([
    ['20', 2000],
    ['20,50', 2050],
    ['20,5', 2050],
    ['R$ 20.50', 2050],
    [' 1000 ', 100_000],
    ['0,50', 50],
  ])('entende %j como %d centavos', (texto, centavos) => {
    expect(lerPreco(texto)).toBe(centavos);
  });

  it.each(['', '   '])('é opcional: %j fica sem preço', (texto) => {
    expect(lerPreco(texto)).toBeNull();
  });

  it.each(['0', '0,00', '-5', '1000,01', '20,555', 'vinte', '1.000,00', `1${' '.repeat(99_000)}x`])(
    'recusa um valor como %.12j',
    (texto) => {
      expect(() => lerPreco(texto)).toThrow(expect.objectContaining({ codigo: 'PRECO_INVALIDO' }));
    },
  );
});
