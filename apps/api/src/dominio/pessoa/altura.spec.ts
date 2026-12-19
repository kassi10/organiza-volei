import { lerAltura } from './altura.js';

describe('lerAltura (RN-120)', () => {
  it.each([
    ['1,78', 178],
    ['1.78', 178],
    ['178', 178],
    [' 1,78 m ', 178],
    ['1,8', 180],
    ['2', 200],
    ['1,00', 100],
    ['2,50', 250],
  ])('entende %j como %d cm', (texto, centimetros) => {
    expect(lerAltura(texto)).toBe(centimetros);
  });

  it.each(['', '   '])('é opcional: %j fica sem altura', (texto) => {
    expect(lerAltura(texto)).toBeNull();
  });

  it.each(['0,99', '2,51', '78', '17,8', '1,785', 'alto', '-1,78', '1,7,8'])(
    'recusa %j',
    (texto) => {
      expect(() => lerAltura(texto)).toThrow(
        expect.objectContaining({ codigo: 'ALTURA_INVALIDA' }),
      );
    },
  );
});
