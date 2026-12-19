import { lerAltura } from '../../dominio/pessoa/altura.js';
import { lerNome } from '../../dominio/pessoa/nome.js';
import type { Pessoa } from '../../dominio/pessoa/pessoa.js';
import { lerTelefone } from '../../dominio/pessoa/telefone.js';
import type { Pessoas } from '../portas/pessoas.js';

/** Como a pessoa digitou. A altura vazia apaga a que estava guardada. */
export interface EdicaoDoPerfil {
  nome: string;
  telefone: string;
  altura: string;
}

/** O e-mail vem do login, e a data de nascimento não muda (RN-105). */
export class EditarPerfil {
  constructor(private readonly pessoas: Pessoas) {}

  async executar(pessoaId: string, dados: EdicaoDoPerfil): Promise<Pessoa> {
    return this.pessoas.editar(pessoaId, {
      nome: lerNome(dados.nome),
      telefone: lerTelefone(dados.telefone),
      alturaCm: lerAltura(dados.altura),
    });
  }
}
