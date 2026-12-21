import { lerNome } from './nome.js';

describe('lerNome', () => {
  it('tira espaços sobrando', () => {
    expect(lerNome('  Ana   Souza ')).toBe('Ana Souza');
  });

  it.each(['José D’Ávila', 'Li', 'a'.repeat(80)])('aceita %j', (nome) => {
    expect(lerNome(nome)).toBe(nome);
  });

  it.each(['A', '  ', '123', 'a'.repeat(81)])('recusa %j', (nome) => {
    expect(() => lerNome(nome)).toThrow(expect.objectContaining({ codigo: 'NOME_INVALIDO' }));
  });
});
