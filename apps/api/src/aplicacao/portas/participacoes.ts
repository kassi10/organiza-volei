import type { LugarEmPartida } from '../../dominio/participacao/outras.js';
import type {
  Participacao,
  SituacaoDaParticipacao,
} from '../../dominio/participacao/participacao.js';

export interface DesistenciaTardia {
  pessoaId: string;
  partidaId: string;
  desistiuEm: Date;
  justificativa: string | null;
}

export interface Participacoes {
  da(partidaId: string, pessoaId: string): Promise<Participacao | null>;
  /** As de uma pessoa, pelo id da partida. */
  daPessoa(pessoaId: string, partidaIds: readonly string[]): Promise<Map<string, Participacao>>;
  /** As de todas as pessoas, na ordem do pedido. */
  nasPartidas(
    partidaIds: readonly string[],
    situacoes: readonly SituacaoDaParticipacao[],
  ): Promise<Participacao[]>;
  /**
   * Onde cada pessoa está confirmada, espera resposta ou vaga, ou foi convidada, nas partidas que
   * ainda não terminaram. Da mais perto para a mais longe.
   */
  emAberto(pessoaIds: readonly string[], agora: Date): Promise<LugarEmPartida[]>;
  /** Cria ou muda. Quem muda trava antes a pessoa e a partida (Pessoas.travar e Partidas.travar). */
  salvar(participacoes: readonly Participacao[]): Promise<void>;
  /** A partida de cada pedido que a pessoa fez depois deste instante, até os cancelados. */
  pedidosFeitos(pessoaId: string, desde: Date): Promise<string[]>;
  registrarPedido(pessoaId: string, partidaId: string, agora: Date): Promise<void>;
  /** Continua guardada se a pessoa pedir para entrar de novo (D-125). */
  registrarDesistenciaTardia(desistencia: DesistenciaTardia): Promise<void>;
  /**
   * Quantas partidas terminaram com o mínimo e com a pessoa confirmada (RN-52 e D-101). Quem não
   * tem nenhuma fica de fora do mapa.
   */
  jogosCumpridos(pessoaIds: readonly string[], agora: Date): Promise<Map<string, number>>;
  /**
   * Quem já esteve numa partida com a pessoa, confirmado ou organizando, e o começo do último jogo
   * juntos. null quando o único ainda não aconteceu.
   */
  companheirosDe(pessoaId: string, agora: Date): Promise<Map<string, Date | null>>;
}

export const PARTICIPACOES = Symbol('Participacoes');
