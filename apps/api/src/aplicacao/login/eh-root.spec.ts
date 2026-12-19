import { pessoaDeTeste } from '../../../test/fakes/pessoa-de-teste.js';
import { ehRoot } from './eh-root.js';

describe('ehRoot (RN-119)', () => {
  const dono = { ...pessoaDeTeste({ email: 'dono@exemplo.com' }), id: '1' };
  const outra = { ...pessoaDeTeste({ email: 'outra@exemplo.com' }), id: '2' };

  it('reconhece só o e-mail da configuração', () => {
    expect(ehRoot(dono, ['dono@exemplo.com'])).toBe(true);
    expect(ehRoot(outra, ['dono@exemplo.com'])).toBe(false);
  });

  it('sem e-mail configurado, ninguém é root', () => {
    expect(ehRoot(dono, [])).toBe(false);
  });
});
