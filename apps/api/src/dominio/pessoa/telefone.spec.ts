import { lerTelefone } from './telefone.js';

describe('lerTelefone (RN-03)', () => {
  it.each(['(49) 99999-9999', '49999999999', '+55 49 99999-9999', '049999999999'])(
    'entende %j',
    (texto) => {
      expect(lerTelefone(texto)).toBe('+5549999999999');
    },
  );

  it('não confunde o DDD 55 com o código do Brasil', () => {
    expect(lerTelefone('(55) 99999-9999')).toBe('+5555999999999');
  });

  it.each(['(49) 3322-1234', '99999-9999', '', '(09) 99999-9999', 'ligue 49999999999 já'])(
    'recusa %j',
    (texto) => {
      expect(() => lerTelefone(texto)).toThrow(
        expect.objectContaining({ codigo: 'TELEFONE_INVALIDO' }),
      );
    },
  );
});
