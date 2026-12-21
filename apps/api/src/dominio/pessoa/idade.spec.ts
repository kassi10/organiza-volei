import { lerNascimento } from './idade.js';

const HOJE = '2026-12-19';

describe('lerNascimento (RN-05)', () => {
  it('aceita quem faz 18 anos hoje', () => {
    expect(lerNascimento('2008-12-19', HOJE)).toBe('2008-12-19');
  });

  it('recusa quem faz 18 anos amanhã', () => {
    expect(() => lerNascimento('2008-12-20', HOJE)).toThrow(
      expect.objectContaining({ codigo: 'MENOR_DE_18' }),
    );
  });

  it('quem nasceu em 29 de fevereiro faz 18 anos em 1º de março', () => {
    expect(() => lerNascimento('2008-02-29', '2026-02-28')).toThrow(
      expect.objectContaining({ codigo: 'MENOR_DE_18' }),
    );
    expect(lerNascimento('2008-02-29', '2026-03-01')).toBe('2008-02-29');
  });

  it.each(['2026-02-30', '1899-12-31', '2027-01-01', '19/12/2000', '', '2001-02-29', '2000-13-01'])(
    'recusa a data %j',
    (data) => {
      expect(() => lerNascimento(data, HOJE)).toThrow(
        expect.objectContaining({ codigo: 'DATA_INVALIDA' }),
      );
    },
  );
});
