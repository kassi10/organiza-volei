import type {
  NotificacaoGuardada,
  NovaNotificacao,
  Sino,
} from '../../src/aplicacao/portas/sino.js';
import { partidaDeTeste } from './partida-de-teste.js';

export class SinoEmMemoria implements Sino {
  todas: (NovaNotificacao & { id: string; criadaEm: Date; lida: boolean })[] = [];
  private proximoId = 1;

  /** Quem recebeu, o tipo e de quem fala, na ordem. */
  resumo(): (string | null)[][] {
    return this.todas.map(({ pessoaId, tipo, quem }) => [pessoaId, tipo, quem]);
  }

  async guardar(novas: readonly NovaNotificacao[], agora: Date): Promise<void> {
    for (const nova of novas) {
      this.todas.push({
        ...nova,
        id: `notificacao-${this.proximoId++}`,
        criadaEm: agora,
        lida: false,
      });
    }
  }

  async ultimasDe(pessoaId: string, quantas: number): Promise<NotificacaoGuardada[]> {
    const { modalidade, inicio } = partidaDeTeste();
    return this.todas
      .filter((uma) => uma.pessoaId === pessoaId)
      .toReversed()
      .slice(0, quantas)
      .map(({ quem, id, tipo, codigo, dados, criadaEm, lida }) => ({
        id,
        tipo,
        codigo,
        dados,
        criadaEm,
        lida,
        partida: { modalidade, inicio },
        nome: quem,
      }));
  }

  async quantasNovas(pessoaId: string): Promise<number> {
    return this.todas.filter((uma) => uma.pessoaId === pessoaId && !uma.lida).length;
  }

  async marcarLidas(pessoaId: string, ate: Date): Promise<void> {
    for (const uma of this.todas) {
      uma.lida ||= uma.pessoaId === pessoaId && uma.criadaEm <= ate;
    }
  }

  async apagarConvite(pessoaId: string, codigo: string): Promise<void> {
    this.todas = this.todas.filter(
      (uma) => uma.pessoaId !== pessoaId || uma.codigo !== codigo || uma.tipo !== 'convidado',
    );
  }

  async apagarAntesDe(instante: Date): Promise<void> {
    this.todas = this.todas.filter(({ criadaEm }) => criadaEm >= instante);
  }
}
