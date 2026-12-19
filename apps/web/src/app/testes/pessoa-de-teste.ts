import type { PessoaLogada } from '@voleka/contratos';

/** Uma pessoa logada. Cada teste muda só o que importa para ele. */
export function pessoaDeTeste(dados: Partial<PessoaLogada> = {}): PessoaLogada {
  return {
    id: '1',
    nome: 'Ana Souza',
    email: 'ana@exemplo.com',
    telefone: '+5549999999999',
    dataDeNascimento: '1995-05-10',
    alturaCm: 178,
    root: false,
    ...dados,
  };
}
