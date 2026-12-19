import type {
  Participacao,
  SituacaoDaParticipacao,
} from '../../dominio/participacao/participacao.js';

export interface Participacoes {
  da(partidaId: string, pessoaId: string): Promise<Participacao | null>;
  /** As de uma pessoa, pelo id da partida. */
  daPessoa(pessoaId: string, partidaIds: readonly string[]): Promise<Map<string, Participacao>>;
  /** As de todas as pessoas, na ordem do pedido. */
  nasPartidas(
    partidaIds: readonly string[],
    situacoes: readonly SituacaoDaParticipacao[],
  ): Promise<Participacao[]>;
  /** Cria ou muda. Quem muda trava a partida antes (Partidas.travar). */
  salvar(participacoes: readonly Participacao[]): Promise<void>;
  /** Em quantas partidas a pessoa pediu para participar depois deste instante. */
  quantasPediu(pessoaId: string, desde: Date): Promise<number>;
  /**
   * Quantas partidas terminaram com o mínimo e com a pessoa confirmada (RN-52 e D-101). Quem não
   * tem nenhuma fica de fora do mapa.
   */
  jogosCumpridos(pessoaIds: readonly string[], agora: Date): Promise<Map<string, number>>;
}

export const PARTICIPACOES = Symbol('Participacoes');
