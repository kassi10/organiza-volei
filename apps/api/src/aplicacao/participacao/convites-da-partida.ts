import {
  cancelarConvite,
  convidar,
  ehOferta,
  limiteDoConvite,
  oferecerVaga,
} from '../../dominio/participacao/convidar.js';
import type { Participacao } from '../../dominio/participacao/participacao.js';
import { exigirAdmin } from '../../dominio/participacao/responder.js';
import { remover } from '../../dominio/participacao/sair-da-vaga.js';
import { ehAdmin, type Partida } from '../../dominio/partida/partida.js';
import { avisarVagaAberta } from '../avisos/avisar-vaga-aberta.js';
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

/** Quem o admin chama e quem ele tira (documento 04, seção 5.2, e documento 08, seções 5 e 6). */
export class ConvitesDaPartida {
  constructor(private readonly deps: Dependencias) {}

  /** Avisa cada pessoa chamada, porque o convite já segura a vaga (RN-26). */
  convidar(admin: string, codigo: string, pessoaIds: readonly string[]): Promise<PartidaVista> {
    const { participacoes, pessoas } = this.deps;
    return this.mudar(admin, codigo, pessoaIds, async (partida, agora) => {
      const existem = [...(await pessoas.nomesDe(pessoaIds)).keys()];
      const atuais = await this.atuais(partida, existem);
      const novas = convidar(
        partida,
        atuais,
        existem,
        admin,
        agora,
        (await this.fila(partida)).length,
      );
      await participacoes.salvar(novas);
      await this.chamar(partida, novas, admin, agora);
    });
  }

  /** Chama o primeiro da lista de espera para a vaga livre (D-122). */
  oferecer(admin: string, codigo: string, pessoaId: string): Promise<PartidaVista> {
    const { participacoes } = this.deps;
    return this.mudar(admin, codigo, [pessoaId], async (partida, agora) => {
      const atual = await participacoes.da(partida.id, pessoaId);
      const oferta = oferecerVaga(partida, atual, await this.fila(partida), admin, agora);
      if (oferta !== atual) {
        await participacoes.salvar([oferta]);
        await this.chamar(partida, [oferta], admin, agora);
      }
    });
  }

  /** Tira um confirmado ou alguém da lista de espera. Um co-organizador deixa também a organização. */
  remover(admin: string, codigo: string, pessoaId: string): Promise<PartidaVista> {
    const { avisos, participacoes, partidas } = this.deps;
    return this.mudar(admin, codigo, [pessoaId], async (partida, agora) => {
      const atual = await participacoes.da(partida.id, pessoaId);
      const nova = remover(partida, atual, admin, agora);
      if (nova === atual) {
        return;
      }
      await participacoes.salvar([nova]);
      if (ehAdmin(partida, pessoaId)) {
        const outros = partida.coOrganizadores.filter((um) => um.pessoaId !== pessoaId);
        await partidas.salvarCoOrganizadores(partida.id, outros);
      }
      await avisos.avisar([pessoaId], { tipo: 'removido', codigo: partida.codigo }, agora);
      if (atual!.situacao === 'confirmado') {
        const saida = { quem: pessoaId, como: 'removido' } as const;
        await avisarVagaAberta(avisos, partida, saida, admin, agora);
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
          {
            tipo: ehOferta(atual) ? 'oferta-cancelada' : 'convite-cancelado',
            codigo: partida.codigo,
          },
          agora,
        );
      }
    });
  }

  /** Marca o fim de cada convite e avisa quem foi chamado. */
  private async chamar(
    { codigo, ...partida }: Partida,
    novas: readonly Participacao[],
    admin: string,
    agora: Date,
  ): Promise<void> {
    const { agenda, avisos } = this.deps;
    for (const { pessoaId } of novas) {
      // Sem chave, pelo mesmo motivo dos avisos dos pedidos. Quem executa confere o estado.
      await agenda.agendar({
        tipo: VENCER_CONVITE,
        venceEm: limiteDoConvite(partida, agora),
        dados: { codigo, pessoaId },
      });
    }
    const chamadas = novas.map(({ pessoaId }) => pessoaId).filter((id) => id !== admin);
    await avisos.avisar(chamadas, { tipo: 'convidado', codigo }, agora);
  }

  private fila(partida: Partida): Promise<Participacao[]> {
    return this.deps.participacoes.nasPartidas([partida.id], ['espera']);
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
