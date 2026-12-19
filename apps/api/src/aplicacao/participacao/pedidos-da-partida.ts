import type { MotivoDaRecusa, Participacao } from '../../dominio/participacao/participacao.js';
import { aprovar, exigirAdmin, recusar } from '../../dominio/participacao/responder.js';
import { faltamParaOMinimo, type Partida } from '../../dominio/partida/partida.js';
import type { Posicao } from '../../dominio/partida/posicao.js';
import type { Avisos } from '../avisos/avisos.js';
import { acharPartida } from '../partida/achar-partida.js';
import { mostrarPartidas, type PartidaVista } from '../partida/partida-vista.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import type { Transacao } from '../portas/transacao.js';
import { quemEspera } from './quem-espera.js';

interface Dependencias {
  relogio: Relogio;
  transacao: Transacao;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
  avisos: Avisos;
}

/** O que o admin vê para decidir. O telefone só aparece aqui (RN-04). */
export interface PedidoVisto {
  pessoaId: string;
  nome: string;
  telefone: string;
  pedidoEm: Date;
  posicoes: Posicao[];
  mensagem: string | null;
  jogosCumpridos: number;
}

/** O que aconteceu com um pedido que o admin mandou responder. */
export interface RespostaVista {
  pessoaId: string;
  nome: string;
  situacao: 'confirmado' | 'espera' | 'recusado' | 'cancelado';
  /** Quem respondeu e quando. null quando a própria pessoa cancelou. */
  por: string | null;
  em: Date | null;
  /** false quando outra resposta, ou o cancelamento, chegou antes (RN-71). */
  agora: boolean;
}

export interface PedidosVistos {
  partida: PartidaVista;
  pedidos: PedidoVisto[];
  respostas: RespostaVista[];
}

/** Os pedidos de uma partida, para quem organiza ver e responder (documento 06). */
export class PedidosDaPartida {
  constructor(private readonly deps: Dependencias) {}

  async ver(admin: string, codigo: string): Promise<PedidosVistos> {
    const { relogio, partidas } = this.deps;
    const partida = await acharPartida(codigo, (valido) => partidas.porCodigo(valido));
    exigirAdmin(partida, admin);
    return this.mostrar(partida, admin, [], relogio.agora());
  }

  aprovar(admin: string, codigo: string, pessoaIds: readonly string[]): Promise<PedidosVistos> {
    return this.responder(admin, codigo, pessoaIds, (partida, escolhidas, agora) =>
      aprovar(partida, escolhidas, admin, agora),
    );
  }

  recusar(
    admin: string,
    codigo: string,
    pessoaId: string,
    motivo: MotivoDaRecusa | null,
  ): Promise<PedidosVistos> {
    return this.responder(admin, codigo, [pessoaId], (partida, escolhidas, agora) =>
      escolhidas
        .map((escolhida) => recusar(partida, escolhida, motivo, admin, agora))
        .filter((recusada) => !escolhidas.includes(recusada)),
    );
  }

  /** A regra devolve só quem mudou. */
  private async responder(
    admin: string,
    codigo: string,
    pessoaIds: readonly string[],
    regra: (partida: Partida, escolhidas: Participacao[], agora: Date) => Participacao[],
  ): Promise<PedidosVistos> {
    const { relogio, transacao, partidas, participacoes } = this.deps;
    const agora = relogio.agora();

    const { partida, respostas } = await transacao.executar(async () => {
      const travada = await acharPartida(codigo, (valido) => partidas.travar(valido));
      exigirAdmin(travada, admin);
      const todas = await participacoes.nasPartidas(
        [travada.id],
        ['pendente', 'confirmado', 'espera', 'recusado', 'cancelado'],
      );
      const escolhidas = todas.filter(({ pessoaId }) => pessoaIds.includes(pessoaId));
      const mudaram = regra(travada, escolhidas, agora);
      await participacoes.salvar(mudaram);
      const atual = await acharPartida(codigo, (valido) => partidas.porCodigo(valido));
      await this.avisar(travada, atual, mudaram, admin, agora);

      const depois = new Map(mudaram.map((uma) => [uma.pessoaId, uma]));
      return {
        partida: atual,
        respostas: escolhidas.map((antes) => ({
          participacao: depois.get(antes.pessoaId) ?? antes,
          agora: depois.has(antes.pessoaId),
        })),
      };
    });
    return this.mostrar(partida, admin, respostas, agora);
  }

  private async avisar(
    antes: Partida,
    depois: Partida,
    mudaram: readonly Participacao[],
    admin: string,
    agora: Date,
  ): Promise<void> {
    const { avisos } = this.deps;
    const { codigo } = depois;
    for (const { pessoaId, situacao } of mudaram) {
      if (situacao === 'confirmado' || situacao === 'espera' || situacao === 'recusado') {
        await avisos.avisar([pessoaId], { tipo: situacao, codigo }, agora);
      }
    }
    // RN-18. Quem acabou de entrar recebe só o próprio aviso, e quem aprovou viu na tela.
    if (faltamParaOMinimo(antes) > 0 && faltamParaOMinimo(depois) === 0) {
      const jaEstavam = antes.confirmados.map(({ pessoaId }) => pessoaId);
      const avisados = jaEstavam.filter((pessoaId) => pessoaId !== admin);
      await avisos.avisar(avisados, { tipo: 'partida-confirmada', codigo }, agora);
    }
  }

  private async mostrar(
    partida: Partida,
    admin: string,
    respostas: readonly { participacao: Participacao; agora: boolean }[],
    agora: Date,
  ): Promise<PedidosVistos> {
    const { participacoes, pessoas } = this.deps;
    const pedidos = await quemEspera(participacoes, partida, agora);
    const quemPediu = pedidos.map(({ pessoaId }) => pessoaId);
    const envolvidos = respostas.flatMap(({ participacao }) => [
      participacao.pessoaId,
      ...(participacao.respondidoPor ? [participacao.respondidoPor] : []),
    ]);
    const [[vista], contatos, nomes, cumpridos] = await Promise.all([
      mostrarPartidas([partida], admin, this.deps, agora),
      pessoas.contatosDe(quemPediu),
      pessoas.nomesDe(envolvidos),
      participacoes.jogosCumpridos(quemPediu, agora),
    ]);

    return {
      partida: vista,
      pedidos: pedidos.map(({ pessoaId, pedidoEm, posicoes, mensagem }) => ({
        pessoaId,
        nome: contatos.get(pessoaId)?.nome ?? '',
        telefone: contatos.get(pessoaId)?.telefone ?? '',
        pedidoEm: pedidoEm!,
        posicoes,
        mensagem,
        jogosCumpridos: cumpridos.get(pessoaId) ?? 0,
      })),
      respostas: respostas.map(({ participacao, agora: mudouAgora }) =>
        mostrarResposta(participacao, nomes, mudouAgora),
      ),
    };
  }
}

function mostrarResposta(
  { pessoaId, situacao, respondidoPor, respondidoEm }: Participacao,
  nomes: ReadonlyMap<string, string>,
  agora: boolean,
): RespostaVista {
  const cancelou = situacao === 'cancelado';
  return {
    pessoaId,
    nome: nomes.get(pessoaId) ?? '',
    situacao: situacao as RespostaVista['situacao'],
    por: cancelou || !respondidoPor ? null : (nomes.get(respondidoPor) ?? null),
    em: cancelou ? null : respondidoEm,
    agora,
  };
}
