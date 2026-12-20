import { proximoLembrete } from '../../dominio/participacao/lembrete.js';
import { adminsDa } from '../../dominio/partida/partida.js';
import { quemEspera } from '../participacao/quem-espera.js';
import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Avisos } from './avisos.js';
import { type AvisosDosPedidos, LEMBRAR_DOS_PEDIDOS } from './avisos-dos-pedidos.js';

interface Dependencias {
  partidas: Partidas;
  participacoes: Participacoes;
  avisos: Avisos;
  avisosDosPedidos: AvisosDosPedidos;
}

/** Lembra os admins dos pedidos parados (RN-70). */
export class LembrarDosPedidos implements ExecutorDeTarefa {
  readonly tipo = LEMBRAR_DOS_PEDIDOS;

  constructor(private readonly deps: Dependencias) {}

  async executar(dados: Record<string, unknown>, agora: Date): Promise<void> {
    const { partidas, participacoes, avisos, avisosDosPedidos } = this.deps;
    const partida = await partidas.travar(String(dados.codigo));
    if (!partida) {
      return;
    }
    const { lembradosEm } = await partidas.avisosDosPedidos(partida.id);
    const esperando = await quemEspera(participacoes, partida, agora);
    const pedidos = esperando.flatMap(({ pedidoEm }) => pedidoEm ?? []);
    const venceEm = proximoLembrete(pedidos, lembradosEm, partida.inicio);
    if (!venceEm || lembradosEm?.getTime() === agora.getTime()) {
      return; // Já responderam, ou o lembrete saiu nesta mesma passada do relógio.
    }
    if (venceEm > agora) {
      // Esta tarefa era de um pedido já respondido, e pode ser a única que sobrou para os outros.
      await avisosDosPedidos.agendarLembrete(partida, pedidos, lembradosEm);
      return;
    }
    await avisos.avisar(adminsDa(partida), { tipo: 'pedidos', codigo: partida.codigo }, agora);
    await partidas.marcarAvisosDosPedidos(partida.id, { lembradosEm: agora });
    await avisosDosPedidos.agendarLembrete(partida, pedidos, agora);
  }
}
