import { faltamParaOMinimo, type Partida } from './partida.js';

export type Situacao = 'aberta' | 'confirmada' | 'aguardando' | 'encerrada';

/**
 * A situação sai dos fatos, e não de um campo guardado. Assim ela muda sozinha quando o prazo
 * vence ou alguém confirma, e nunca fica desatualizada.
 */
export function situacaoDa(partida: Partida, agora: Date): Situacao {
  if (agora >= partida.inicio) {
    return 'encerrada'; // RN-17
  }
  if (faltamParaOMinimo(partida) === 0) {
    return 'confirmada'; // RN-18
  }
  return agora >= partida.prazoParaFechar ? 'aguardando' : 'aberta'; // RN-16
}
