import { ErroDeRegra } from '../comum/erro-de-regra.js';
import type { Partida } from '../partida/partida.js';
import type { Posicao } from '../partida/posicao.js';

/** As outras situações da seção 4.4 das regras entram com as funcionalidades delas. */
export type SituacaoDaParticipacao =
  'pendente' | 'confirmado' | 'espera' | 'recusado' | 'cancelado';

/** Os motivos prontos da recusa (RN-69). */
export type MotivoDaRecusa = 'time-fechado' | 'nivel' | 'historico';

/** O lugar de uma pessoa numa partida. Cada pessoa tem no máximo um. */
export interface Participacao {
  partidaId: string;
  pessoaId: string;
  situacao: SituacaoDaParticipacao;
  /** Vazio quando a partida não pede posição (RN-109). */
  posicoes: Posicao[];
  /** Só para os admins (RN-66). */
  mensagem: string | null;
  /** Decide a ordem da aprovação e da lista de espera (RN-30). null para quem não passou por pedido. */
  pedidoEm: Date | null;
  /** Quem respondeu e quando, para mostrar ao outro admin (RN-71). */
  respondidoPor: string | null;
  respondidoEm: Date | null;
  motivo: MotivoDaRecusa | null;
  /** Quando ficou confirmado. */
  desde: Date | null;
}

export function exigirQueNaoComecou(partida: Partida, agora: Date): void {
  if (agora >= partida.inicio) {
    throw new ErroDeRegra('PARTIDA_JA_COMECOU');
  }
}
