import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import { lerAltura } from '../../dominio/pessoa/altura.js';
import { lerNascimento } from '../../dominio/pessoa/idade.js';
import { lerNome } from '../../dominio/pessoa/nome.js';
import { lerTelefone } from '../../dominio/pessoa/telefone.js';
import { conferirTermos } from '../../dominio/pessoa/termos.js';
import { diaEmChapeco } from '../../dominio/tempo/dia-em-chapeco.js';
import type { ConcluirLogin, ResultadoDoLogin } from '../login/concluir-login.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import type { Segredos } from '../portas/segredos.js';
import type { Transacao } from '../portas/transacao.js';

/** Como a pessoa digitou. A altura vazia é aceita (RN-120). */
export interface PedidoDeCadastro {
  tokenDeCadastro: string;
  nome: string;
  telefone: string;
  dataDeNascimento: string;
  altura: string;
  versaoDosTermos: string;
}

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  pessoas: Pessoas;
  segredos: Segredos;
  concluirLogin: ConcluirLogin;
}

export class CadastrarPessoa {
  constructor(private readonly deps: Dependencias) {}

  async executar(pedido: PedidoDeCadastro): Promise<ResultadoDoLogin> {
    const { relogio, transacao, pessoas, segredos, concluirLogin } = this.deps;
    const agora = relogio.agora();

    const identidade = segredos.abrirCadastro(pedido.tokenDeCadastro, agora);
    if (!identidade) {
      throw new ErroDeRegra('CADASTRO_VENCIDO');
    }
    conferirTermos(pedido.versaoDosTermos);
    const nova = {
      email: identidade.email,
      googleSub: identidade.googleSub,
      nome: lerNome(pedido.nome),
      telefone: lerTelefone(pedido.telefone),
      dataDeNascimento: lerNascimento(pedido.dataDeNascimento, diaEmChapeco(agora)),
      alturaCm: lerAltura(pedido.altura),
      versaoDosTermos: pedido.versaoDosTermos,
      termosAceitosEm: agora,
    };

    return transacao.executar(async () => {
      // Com um toque duplo em "Criar conta", a conta já existe, e as duas chamadas entram nela.
      // Pode, porque o token prova que o e-mail é desta pessoa.
      await pessoas.criar(nova);
      return concluirLogin.executar(identidade);
    });
  }
}
