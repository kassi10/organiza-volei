import { lerEmail } from './email.js';

describe('lerEmail', () => {
  it('tira espaços e deixa em minúsculas', () => {
    expect(lerEmail(' Ana@Exemplo.com ')).toBe('ana@exemplo.com');
  });

  it.each(['', 'ana', 'ana@', 'a b@exemplo.com', 'ana@exemplo', `${'a'.repeat(243)}@exemplo.com`])(
    'recusa %j',
    (texto) => {
      expect(() => lerEmail(texto)).toThrow(expect.objectContaining({ codigo: 'EMAIL_INVALIDO' }));
    },
  );
});
