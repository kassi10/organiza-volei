import { cancelarConvite, convidar, limiteDoConvite } from '../../dominio/participacao/convidar.js';
import type { Participacao } from '../../dominio/participacao/participacao.js';
import { exigirAdmin } from '../../dominio/participacao/responder.js';
import type { Partida } from '../../dominio/partida/partida.js';
import type { Avisos } from '../avisos/avisos.js';
import { acharPartida } from '../partida/achar-partida.js';
import { mostrarPartidas, type PartidaVista } from '../partida/partida-vista.js';
import type { Agenda } from '../portas/agenda.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import type { Transacao } from '../portas/transacao.js';
import { VENCER_CONVITE } from './vencer-convite.js';

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  agenda: Agenda;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
  avisos: Avisos;
}

/** Os fixos que o admin chama (documento 04, seção 5.2, e documento 08, seção 6). */
export class ConvitesDaPartida {
  constructor(private readonly deps: Dependencias) {}

  /** O convite não manda aviso: o admin compartilha o link no grupo (RN-26). */
  convidar(admin: string, codigo: string, pessoaIds: readonly string[]): Promise<PartidaVista> {
    const { agenda, participacoes, pessoas } = this.deps;
    return this.mudar(admin, codigo, pessoaIds, async (partida, agora) => {
      const existem = [...(await pessoas.nomesDe(pessoaIds)).keys()];
      const atuais = await this.atuais(partida, existem);
      const novas = convidar(partida, atuais, existem, admin, agora);
      await participacoes.salvar(novas);
      for (const { pessoaId } of novas) {
        // Sem chave, pelo mesmo motivo dos avisos dos pedidos. Quem executa confere o estado.
        await agenda.agendar({
          tipo: VENCER_CONVITE,
          venceEm: limiteDoConvite(partida, agora),
          dados: { codigo: partida.codigo, pessoaId },
        });
      }
    });
  }

  cancelar(admin: string, codigo: string, pessoaId: string): Promise<PartidaVista> {
    const { avisos, participacoes } = this.deps;
    return this.mudar(admin, codigo, [pessoaId], async (partida, agora) => {
      exigirAdmin(partida, admin);
      const atual = await participacoes.da(partida.id, pessoaId);
      const nova = atual && cancelarConvite(partida, atual, admin, agora);
      if (!nova || nova === atual) {
        return;
      }
      await participacoes.salvar([nova]);
      if (pessoaId !== admin) {
        await avisos.avisar(
          [pessoaId],
          { tipo: 'convite-cancelado', codigo: partida.codigo },
          agora,
        );
      }
    });
  }

  private async atuais(
    partida: Partida,
    pessoaIds: readonly string[],
  ): Promise<Map<string, Participacao>> {
    const atuais = new Map<string, Participacao>();
    for (const pessoaId of pessoaIds) {
      const atual = await this.deps.participacoes.da(partida.id, pessoaId);
      if (atual) {
        atuais.set(pessoaId, atual);
      }
    }
    return atuais;
  }

  private async mudar(
    admin: string,
    codigo: string,
    pessoaIds: readonly string[],
    acao: (partida: Partida, agora: Date) => Promise<void>,
  ): Promise<PartidaVista> {
    const { relogio, transacao, partidas, pessoas } = this.deps;
    const agora = relogio.agora();
    const partida = await transacao.executar(async () => {
      // Sempre nesta ordem, primeiro as pessoas e depois a partida (documento 14, seção 5.8).
      await pessoas.travar(pessoaIds);
      await acao(await acharPartida(codigo, (valido) => partidas.travar(valido)), agora);
      return acharPartida(codigo, (valido) => partidas.porCodigo(valido));
    });
    const [vista] = await mostrarPartidas([partida], admin, this.deps, agora);
    return vista;
  }
}
