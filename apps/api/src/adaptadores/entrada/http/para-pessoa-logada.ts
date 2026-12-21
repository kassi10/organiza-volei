import type { PessoaLogada } from '@voleka/contratos';
import { ehRoot } from '../../../aplicacao/login/eh-root.js';
import type { Pessoa } from '../../../dominio/pessoa/pessoa.js';

/** O que a própria pessoa vê da sua conta. Nunca usar para mostrar alguém a outra pessoa. */
export function paraPessoaLogada(pessoa: Pessoa, emailsRoot: readonly string[]): PessoaLogada {
  return {
    id: pessoa.id,
    nome: pessoa.nome,
    email: pessoa.email,
    telefone: pessoa.telefone,
    dataDeNascimento: pessoa.dataDeNascimento,
    alturaCm: pessoa.alturaCm,
    root: ehRoot(pessoa, emailsRoot),
  };
}
