import type { Pessoa } from '../../src/dominio/pessoa/pessoa.js';

/** Uma pessoa válida. Cada teste muda só o que importa para ele. */
export function pessoaDeTeste(dados: Partial<Omit<Pessoa, 'id'>> = {}): Omit<Pessoa, 'id'> {
  return {
    email: 'ana@exemplo.com',
    googleSub: null,
    nome: 'Ana Souza',
    telefone: '+5549999999999',
    dataDeNascimento: '1995-05-10',
    alturaCm: 178,
    versaoDosTermos: 'teste-2026-12',
    termosAceitosEm: new Date('2026-01-01T12:00:00Z'),
    ...dados,
  };
}
