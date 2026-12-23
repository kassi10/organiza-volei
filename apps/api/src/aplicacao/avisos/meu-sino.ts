import type { NotificacaoGuardada, Sino } from '../portas/sino.js';
import type { Relogio } from '../portas/relogio.js';
import { type TextoDaNotificacao, textoDaNotificacao } from './texto-da-notificacao.js';

const QUANTAS = 30;
const VALIDADE_MS = 30 * 24 * 60 * 60_000;

export type NotificacaoVista = TextoDaNotificacao &
  Pick<NotificacaoGuardada, 'id' | 'criadaEm' | 'lida'>;

interface Dependencias {
  relogio: Relogio;
  sino: Sino;
}

/** O sino do cabeçalho (RN-133). */
export class MeuSino {
  constructor(private readonly deps: Dependencias) {}

  async ultimas(pessoaId: string): Promise<NotificacaoVista[]> {
    const guardadas = await this.deps.sino.ultimasDe(pessoaId, QUANTAS);
    return guardadas.map((uma) => ({
      id: uma.id,
      ...textoDaNotificacao(uma),
      criadaEm: uma.criadaEm,
      lida: uma.lida,
    }));
  }

  quantasNovas(pessoaId: string): Promise<number> {
    return this.deps.sino.quantasNovas(pessoaId);
  }

  marcarLidas(pessoaId: string, ate: Date): Promise<void> {
    return this.deps.sino.marcarLidas(pessoaId, ate, this.deps.relogio.agora());
  }

  apagarVencidas(agora: Date): Promise<void> {
    return this.deps.sino.apagarAntesDe(new Date(agora.getTime() - VALIDADE_MS));
  }
}
