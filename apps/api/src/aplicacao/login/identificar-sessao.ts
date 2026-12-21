import type { Pessoa } from '../../dominio/pessoa/pessoa.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import type { Segredos } from '../portas/segredos.js';
import type { Sessao, Sessoes } from '../portas/sessoes.js';
import { fimDaSessao, UM_DIA_MS } from './validade-da-sessao.js';

interface Dependencias {
  relogio: Relogio;
  sessoes: Sessoes;
  segredos: Segredos;
  pessoas: Pessoas;
}

/** Diz de quem é o token, ou null se ele não vale. */
export class IdentificarSessao {
  constructor(private readonly deps: Dependencias) {}

  async executar(token: string): Promise<Pessoa | null> {
    const { relogio, sessoes, segredos, pessoas } = this.deps;
    const agora = relogio.agora();

    const sessao = await sessoes.porHash(segredos.hashDoToken(token));
    if (!sessao || sessao.expiraEm <= agora) {
      return null;
    }
    await this.renovar(sessao, agora);
    return pessoas.porId(sessao.pessoaId);
  }

  /** No máximo uma vez por dia, para não gravar no banco a cada clique. */
  private async renovar(sessao: Sessao, agora: Date): Promise<void> {
    if (agora.getTime() - sessao.usadaEm.getTime() >= UM_DIA_MS) {
      await this.deps.sessoes.renovar(sessao.id, agora, fimDaSessao(agora));
    }
  }
}
