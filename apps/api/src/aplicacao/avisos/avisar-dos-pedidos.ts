import { adminsDa } from '../../dominio/partida/partida.js';
import { quemEspera } from '../participacao/quem-espera.js';
import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Avisos } from './avisos.js';
import { AVISAR_DOS_PEDIDOS } from './avisos-dos-pedidos.js';

interface Dependencias {
  partidas: Partidas;
  participacoes: Participacoes;
  avisos: Avisos;
}

/** Avisa os admins dos pedidos novos, todos juntos (RN-63). */
export class AvisarDosPedidos implements ExecutorDeTarefa {
  readonly tipo = AVISAR_DOS_PEDIDOS;

  constructor(private readonly deps: Dependencias) {}

  async executar(dados: Record<string, unknown>, agora: Date): Promise<void> {
    const { partidas, participacoes, avisos } = this.deps;
    const partida = await partidas.travar(String(dados.codigo));
    if (!partida) {
      return;
    }
    const { avisadosEm } = await partidas.avisosDosPedidos(partida.id);
    const esperando = await quemEspera(participacoes, partida, agora);
    const haNovos = esperando.some(
      ({ pedidoEm }) => pedidoEm && (!avisadosEm || pedidoEm > avisadosEm),
    );
    if (haNovos) {
      await avisos.avisar(adminsDa(partida), { tipo: 'pedidos', codigo: partida.codigo }, agora);
      await partidas.marcarAvisosDosPedidos(partida.id, { avisadosEm: agora });
    }
  }
}
