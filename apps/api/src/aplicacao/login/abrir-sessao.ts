import type { Relogio } from '../portas/relogio.js';
import type { Segredos } from '../portas/segredos.js';
import type { Sessoes } from '../portas/sessoes.js';
import { fimDaSessao } from './validade-da-sessao.js';

interface Dependencias {
  relogio: Relogio;
  sessoes: Sessoes;
  segredos: Segredos;
}

export class AbrirSessao {
  constructor(private readonly deps: Dependencias) {}

  /** Devolve o token. É a única vez que ele existe no servidor: o banco guarda só o hash. */
  async executar(pessoaId: string): Promise<string> {
    const { relogio, sessoes, segredos } = this.deps;
    const agora = relogio.agora();
    const token = segredos.novoToken();

    await sessoes.apagarVencidas(pessoaId, agora);
    await sessoes.criar({
      pessoaId,
      hash: segredos.hashDoToken(token),
      usadaEm: agora,
      expiraEm: fimDaSessao(agora),
    });
    return token;
  }
}
