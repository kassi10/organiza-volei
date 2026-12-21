import { proximoLembrete, quandoAvisarDosPedidos } from '../../dominio/participacao/lembrete.js';
import type { Partida } from '../../dominio/partida/partida.js';
import type { Agenda } from '../portas/agenda.js';
import type { Partidas } from '../portas/partidas.js';

export const AVISAR_DOS_PEDIDOS = 'avisar-dos-pedidos';
export const LEMBRAR_DOS_PEDIDOS = 'lembrar-dos-pedidos';

interface Dependencias {
  agenda: Agenda;
  partidas: Partidas;
}

/**
 * Agenda o aviso e o lembrete que os admins recebem (RN-63 e RN-70). Cada pedido agenda os seus, e
 * quem executa confere se outro já avisou. Uma tarefa só por partida, com chave, travaria: aqui a
 * partida é travada antes da tarefa, e no relógio é o contrário.
 */
export class AvisosDosPedidos {
  constructor(private readonly deps: Dependencias) {}

  async aoPedir(partida: Partida, agora: Date): Promise<void> {
    const { agenda, partidas } = this.deps;
    const { avisadosEm, lembradosEm } = await partidas.avisosDosPedidos(partida.id);
    await agenda.agendar({
      tipo: AVISAR_DOS_PEDIDOS,
      venceEm: quandoAvisarDosPedidos(avisadosEm, agora),
      dados: { codigo: partida.codigo },
    });
    await this.agendarLembrete(partida, [agora], lembradosEm);
  }

  /** Recebe a hora de cada pedido que espera resposta. */
  async agendarLembrete(
    partida: Partida,
    pedidos: readonly Date[],
    lembradosEm: Date | null,
  ): Promise<void> {
    const venceEm = proximoLembrete(pedidos, lembradosEm, partida.inicio);
    if (venceEm) {
      await this.deps.agenda.agendar({
        tipo: LEMBRAR_DOS_PEDIDOS,
        venceEm,
        dados: { codigo: partida.codigo },
      });
    }
  }
}
