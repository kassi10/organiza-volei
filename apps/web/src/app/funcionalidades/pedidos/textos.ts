import type { PedidoDaApi, RespostaDoPedido } from '@voleka/contratos';
import { formatarQuando } from '../../compartilhado/partida/horario';

/** '12 jogos pelo app'. As faltas entram quando o app souber delas (D-101). */
export function textoDosJogos({ jogosCumpridos }: PedidoDaApi): string {
  if (jogosCumpridos === 0) {
    return 'Ainda não jogou pelo app';
  }
  return `${jogosCumpridos} ${jogosCumpridos === 1 ? 'jogo' : 'jogos'} pelo app`;
}

/** O que acontece ao aprovar: as vagas são de quem pediu primeiro (RN-30 e RN-62). */
export function previsao(quantos: number, vagas: number): string {
  const confirmados = Math.min(quantos, vagas);
  const espera = quantos - confirmados;
  const partes = [
    confirmados && `${confirmados} ${confirmados === 1 ? 'fica confirmado' : 'ficam confirmados'}`,
    espera && `${espera} ${espera === 1 ? 'vai' : 'vão'} para a lista de espera`,
  ];
  return `${partes.filter(Boolean).join(' e ')}.`;
}

const AGORA: Record<RespostaDoPedido['situacao'], string> = {
  confirmado: 'vaga confirmada',
  espera: 'na lista de espera',
  recusado: 'pedido recusado',
  cancelado: 'pedido cancelado',
};

/** Quando outra pessoa respondeu antes, diz quem e quando (RN-71). */
export function textoDaResposta({ nome, situacao, por, em, agora }: RespostaDoPedido): string {
  if (situacao === 'cancelado') {
    // Pode ter sido a própria pessoa, ou uma vaga em outra partida no mesmo horário (D-117).
    return `O pedido de ${nome} foi cancelado.`;
  }
  if (agora) {
    return `${nome}: ${AGORA[situacao]}.`;
  }
  const resultado = situacao === 'recusado' ? 'recusado' : 'aprovado';
  const quem = por ? ` por ${por}` : '';
  const quando = em ? ` (${formatarQuando(em)})` : '';
  return `O pedido de ${nome} já tinha sido ${resultado}${quem}${quando}.`;
}
