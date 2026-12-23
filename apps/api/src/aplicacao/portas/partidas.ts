import type { FiltroDeJogos } from '../../dominio/partida/filtro-de-jogos.js';
import type { CoOrganizador, Partida } from '../../dominio/partida/partida.js';

/** Quando os admins foram avisados (RN-63) e lembrados (RN-70) dos pedidos pela última vez. */
export interface AvisosFeitos {
  avisadosEm: Date | null;
  lembradosEm: Date | null;
}

export interface Partidas {
  /** A chave vem do celular de quem cria, e cada pessoa usa a sua uma vez só. */
  criar(partida: Partida, chave: string): Promise<void>;
  porChave(organizadorId: string, chave: string): Promise<Partida | null>;
  porCodigo(codigo: string): Promise<Partida | null>;
  /** Até o fim da transação, as ações nesta partida acontecem uma de cada vez. */
  travar(codigo: string): Promise<Partida | null>;
  /**
   * As que ainda não terminaram e que a pessoa organiza, ajuda a organizar ou joga, mais as que não
   * começaram e em que ela foi convidada ou espera resposta ou vaga. Da mais perto para a mais longe.
   */
  proximasDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]>;
  /** As que já terminaram e que a pessoa organizou ou jogou, da mais recente para a mais antiga. */
  anterioresDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]>;
  /** As que aparecem na lista de jogos (filtro-de-jogos.ts), da mais perto para a mais longe. */
  jogos(filtro: FiltroDeJogos, agora: Date, limite: number): Promise<Partida[]>;
  quantasCriou(organizadorId: string, desde: Date): Promise<number>;
  /** Todas as que ainda não começaram, públicas e privadas, sem limite (D-120). */
  naoComecaram(agora: Date): Promise<Partida[]>;
  /** Troca a lista inteira. Quem muda trava a partida antes. */
  salvarCoOrganizadores(partidaId: string, lista: readonly CoOrganizador[]): Promise<void>;
  /** O novo organizador deixa de ser co-organizador (RN-81). Quem muda trava a partida antes. */
  passarOrganizacao(partidaId: string, pessoaId: string): Promise<void>;
  avisosDosPedidos(partidaId: string): Promise<AvisosFeitos>;
  marcarAvisosDosPedidos(partidaId: string, feitos: Partial<AvisosFeitos>): Promise<void>;
}

export const PARTIDAS = Symbol('Partidas');
