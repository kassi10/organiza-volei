import { ErroDeRegra } from '../comum/erro-de-regra.js';
import type { Partida } from '../partida/partida.js';
import type { Posicao } from '../partida/posicao.js';

/** As situações da seção 4.4 das regras. As que faltam entram com as funcionalidades delas. */
export const SITUACOES_DA_PARTICIPACAO = [
  'pendente',
  'confirmado',
  'espera',
  'recusado',
  'cancelado',
  'convidado',
  'convite-recusado',
  'convite-expirado',
  'convite-cancelado',
  'desistiu',
  'desistiu-tarde',
  'removido',
] as const;

export type SituacaoDaParticipacao = (typeof SITUACOES_DA_PARTICIPACAO)[number];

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
  /** O admin que chamou o fixo, e quando (RN-24 e RN-27). */
  convidadoPor: string | null;
  convidadoEm: Date | null;
  /** Quantas vezes foi chamada para esta partida, contando os convites cancelados (RN-123). */
  convites: number;
}

export function exigirQueNaoComecou(partida: Partida, agora: Date): void {
  if (agora >= partida.inicio) {
    throw new ErroDeRegra('PARTIDA_JA_COMECOU');
  }
}
