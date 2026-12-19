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
    const pessoa = await this.achar(identidade);
    if (!pessoa) {
      return this.mandarParaCadastro(identidade);
    }
    return {
      situacao: 'dentro',
      token: await this.deps.abrirSessao.executar(pessoa.id),
      pessoa,
    };
  }

  /** Primeiro pela conta Google, que continua a mesma quando a pessoa troca de e-mail. */
  private async achar({ email, googleSub }: Identidade): Promise<Pessoa | null> {
    const { pessoas } = this.deps;
    if (googleSub === null) {
      return pessoas.porEmail(email);
    }
    const doGoogle = await pessoas.porGoogleSub(googleSub);
    if (doGoogle) {
      return doGoogle;
    }
    const doEmail = await pessoas.porEmail(email);
    if (!doEmail) {
      return null;
    }
    await pessoas.ligarGoogle(doEmail.id, googleSub);
    return { ...doEmail, googleSub };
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
