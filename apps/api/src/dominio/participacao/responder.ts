import { ErroDeRegra } from '../comum/erro-de-regra.js';
import { ehAdmin, type Partida, vagasParaNovos } from '../partida/partida.js';
import { exigirQueNaoComecou, type MotivoDaRecusa, type Participacao } from './participacao.js';

/** O pedido sem resposta deixa de valer quando o jogo começa, sem precisar de uma tarefa (RN-31). */
export function esperaResposta(
  { situacao }: Participacao,
  { inicio }: Partida,
  agora: Date,
): boolean {
  return situacao === 'pendente' && agora < inicio;
}

/** Na ordem em que pediram. O desempate pelo id deixa a ordem sempre igual. */
export function naOrdemDoPedido(a: Participacao, b: Participacao): number {
  const diferenca = (a.pedidoEm?.getTime() ?? 0) - (b.pedidoEm?.getTime() ?? 0);
  return diferenca || (a.pessoaId < b.pessoaId ? -1 : 1);
}

/**
 * Enquanto há vaga, confirma; depois, põe na lista de espera (RN-30 e RN-62). Devolve só quem
 * mudou: quem cancelou ou já foi respondido fica como está (RN-32 e RN-71). naFila é quanta gente já
 * está na lista de espera, para ninguém passar na frente dela (D-122).
 */
export function aprovar(
  partida: Partida,
  escolhidas: readonly Participacao[],
  quem: string,
  agora: Date,
  naFila = 0,
): Participacao[] {
  exigirQuePodeResponder(partida, quem, agora);
  const vagas = vagasParaNovos(partida, naFila);
  return escolhidas
    .filter(({ situacao }) => situacao === 'pendente')
    .toSorted(naOrdemDoPedido)
    .map((pedido, i) => ({
      ...pedido,
      respondidoPor: quem,
      respondidoEm: agora,
      ...(i < vagas ? { situacao: 'confirmado', desde: agora } : { situacao: 'espera' }),
    }));
}

/** A recusa não tem volta (RN-33). Vale a primeira resposta (RN-71). */
export function recusar(
  partida: Partida,
  pedido: Participacao,
  motivo: MotivoDaRecusa | null,
  quem: string,
  agora: Date,
): Participacao {
  exigirQuePodeResponder(partida, quem, agora);
  if (pedido.situacao !== 'pendente') {
    return pedido;
  }
  return { ...pedido, situacao: 'recusado', motivo, respondidoPor: quem, respondidoEm: agora };
}

export function exigirAdmin(partida: Partida, pessoaId: string): void {
  if (!ehAdmin(partida, pessoaId)) {
    throw new ErroDeRegra('SO_QUEM_ORGANIZA');
  }
}

function exigirQuePodeResponder(partida: Partida, quem: string, agora: Date): void {
  exigirAdmin(partida, quem);
  exigirQueNaoComecou(partida, agora);
}
