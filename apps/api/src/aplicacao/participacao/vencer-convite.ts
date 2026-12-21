import { limiteDoConvite, vencerConvite } from '../../dominio/participacao/convidar.js';
import type { Agenda } from '../portas/agenda.js';
import type { ExecutorDeTarefa } from '../portas/executor-de-tarefa.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';

export const VENCER_CONVITE = 'vencer-convite';

interface Dependencias {
  agenda: Agenda;
  partidas: Partidas;
  participacoes: Participacoes;
}

/** Libera a vaga do fixo que não respondeu até o limite (RN-27). */
export class VencerConvite implements ExecutorDeTarefa {
  readonly tipo = VENCER_CONVITE;

  constructor(private readonly deps: Dependencias) {}

  async executar(dados: Record<string, unknown>, agora: Date): Promise<void> {
    const { agenda, partidas, participacoes } = this.deps;
    const partida = await partidas.travar(String(dados.codigo));
    const atual = partida && (await participacoes.da(partida.id, String(dados.pessoaId)));
    if (!partida || atual?.situacao !== 'convidado') {
      return;
    }
    const nova = vencerConvite(partida, atual, agora);
    if (nova === atual) {
      // O prazo mudou, ou a pessoa foi convidada de novo: o limite agora é outro.
      const venceEm = limiteDoConvite(partida, atual.convidadoEm!);
      await agenda.agendar({ tipo: this.tipo, venceEm, dados });
      return;
    }
    await participacoes.salvar([nova]);
  }
}
