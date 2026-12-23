import { ErroDeRegra } from '../comum/erro-de-regra.js';
import { ehAdmin, type Partida } from '../partida/partida.js';
import { lerPosicoes, type Posicao } from '../partida/posicao.js';
import { lerTexto } from '../partida/textos.js';
import { conviteVale } from './convidar.js';
import {
  exigirQueNaoComecou,
  type Participacao,
  type SituacaoDaParticipacao,
} from './participacao.js';

const LETRAS_DA_MENSAGEM = 200; // RN-122
const DENTRO: readonly SituacaoDaParticipacao[] = ['pendente', 'confirmado', 'espera'];

export interface DadosDoPedido {
  posicoes: readonly Posicao[];
  mensagem: string;
}

/** Quem já pediu ou já está na partida continua como está: repetir o envio não muda nada. */
export function pedir(
  partida: Partida,
  atual: Participacao | null,
  pessoaId: string,
  { posicoes, mensagem }: DadosDoPedido,
  agora: Date,
): Participacao {
  if (ehAdmin(partida, pessoaId)) {
    throw new ErroDeRegra('VOCE_ORGANIZA'); // D-103
  }
  exigirQueNaoComecou(partida, agora);
  if (atual?.situacao === 'recusado' || atual?.situacao === 'removido') {
    throw new ErroDeRegra('NAO_PODE_PEDIR_DE_NOVO'); // RN-33 e RN-68
  }
  if (atual && (DENTRO.includes(atual.situacao) || conviteVale(partida, atual, agora))) {
    return atual;
  }
  return {
    partidaId: partida.id,
    pessoaId,
    situacao: 'pendente',
    posicoes: lerPosicoes(partida, posicoes),
    mensagem: lerTexto(mensagem, LETRAS_DA_MENSAGEM),
    pedidoEm: agora,
    respondidoPor: null,
    respondidoEm: null,
    motivo: null,
    desde: null,
    convidadoPor: null,
    convidadoEm: null,
    convites: atual?.convites ?? 0,
  };
}

/** Cancela o pedido (RN-32) ou sai da lista de espera (RN-73), sem registro de desistência. */
export function sair(partida: Partida, atual: Participacao | null, agora: Date): Participacao {
  if (!atual) {
    throw new ErroDeRegra('NAO_PARTICIPA');
  }
  if (atual.situacao === 'cancelado') {
    return atual;
  }
  exigirQueNaoComecou(partida, agora);
  if (atual.situacao !== 'pendente' && atual.situacao !== 'espera') {
    throw new ErroDeRegra('PEDIDO_JA_RESPONDIDO');
  }
  return { ...atual, situacao: 'cancelado' };
}

/** A posição não reserva vaga, e por isso a mudança não pede aprovação de novo (RN-110). */
export function mudarPosicao(
  partida: Partida,
  atual: Participacao | null,
  posicoes: readonly Posicao[],
  agora: Date,
): Participacao {
  if (!atual || !DENTRO.includes(atual.situacao)) {
    throw new ErroDeRegra('NAO_PARTICIPA');
  }
  exigirQueNaoComecou(partida, agora);
  return { ...atual, posicoes: lerPosicoes(partida, posicoes) };
}
