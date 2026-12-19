import type { Pessoa } from '../../dominio/pessoa/pessoa.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import type { DadosDoCadastro, Segredos } from '../portas/segredos.js';
import type { AbrirSessao } from './abrir-sessao.js';

const VALIDADE_DO_CADASTRO_MS = 30 * 60_000;

/** Quem a pessoa provou ser, pelo código ou pelo Google. */
export type Identidade = DadosDoCadastro;

export type ResultadoDoLogin =
  | { situacao: 'dentro'; token: string; pessoa: Pessoa }
  | { situacao: 'cadastro'; tokenDeCadastro: string; nomeSugerido: string | null };

interface Dependencias {
  relogio: Relogio;
  pessoas: Pessoas;
  segredos: Segredos;
  abrirSessao: AbrirSessao;
}

/** Onde as duas formas de login terminam: abre a sessão ou manda para o cadastro. */
export class ConcluirLogin {
  constructor(private readonly deps: Dependencias) {}

  async executar(identidade: Identidade): Promise<ResultadoDoLogin> {
    const pessoa = await this.deps.pessoas.porEmail(identidade.email);
    if (!pessoa) {
      return this.mandarParaCadastro(identidade);
    }
    return {
      situacao: 'dentro',
      token: await this.deps.abrirSessao.executar(pessoa.id),
      pessoa,
    };
  }

  private mandarParaCadastro(identidade: Identidade): ResultadoDoLogin {
    const { relogio, segredos } = this.deps;
    const expiraEm = new Date(relogio.agora().getTime() + VALIDADE_DO_CADASTRO_MS);
    return {
      situacao: 'cadastro',
      tokenDeCadastro: segredos.assinarCadastro(identidade, expiraEm),
      nomeSugerido: identidade.nomeSugerido,
    };
  }
}
