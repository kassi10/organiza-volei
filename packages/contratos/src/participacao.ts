import type { PartidaDaApi, Posicao } from './partida';

/** Os motivos prontos da recusa (RN-69). */
export type MotivoDaRecusa = 'time-fechado' | 'nivel' | 'historico';

/** Um pedido sem resposta, como o admin da partida vê. */
export interface PedidoDaApi {
  /** O que identifica o pedido nas rotas de aprovar e recusar. */
  pessoa: string;
  nome: string;
  /** '+5549999999999'. Só os admins das partidas em que a pessoa pediu veem (RN-04). */
  telefone: string;
  pedidoEm: string;
  posicoes: Posicao[];
  mensagem: string | null;
  jogosCumpridos: number;
}

/** O que aconteceu com um dos pedidos enviados para aprovar ou recusar. */
export interface RespostaDoPedido {
  pessoa: string;
  nome: string;
  situacao: 'confirmado' | 'espera' | 'recusado' | 'cancelado';
  /** Quem respondeu e quando. null quando a própria pessoa cancelou. */
  por: string | null;
  em: string | null;
  /** false quando outra resposta, ou o cancelamento, chegou antes (RN-71). */
  agora: boolean;
}

export interface PedidosDaPartida {
  partida: PartidaDaApi;
  /** Na ordem em que foram feitos. */
  pedidos: PedidoDaApi[];
  /** Vazia em quem só está vendo. */
  respostas: RespostaDoPedido[];
}

export interface PedidosParaAprovar {
  pessoas: string[];
}

export interface PedidoParaRecusar {
  pessoa: string;
  /** null manda a mensagem padrão, sem motivo. */
  motivo: MotivoDaRecusa | null;
}
