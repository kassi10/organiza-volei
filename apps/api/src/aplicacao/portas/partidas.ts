import type { FiltroDeJogos } from '../../dominio/partida/filtro-de-jogos.js';
import type { Partida } from '../../dominio/partida/partida.js';

export interface Partidas {
  /** A chave vem do celular de quem cria, e cada pessoa usa a sua uma vez só. */
  criar(partida: Partida, chave: string): Promise<void>;
  porChave(organizadorId: string, chave: string): Promise<Partida | null>;
  porCodigo(codigo: string): Promise<Partida | null>;
  /** As que a pessoa organiza ou joga e ainda não terminaram, da mais perto para a mais longe. */
  proximasDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]>;
  /** As que já terminaram, da mais recente para a mais antiga. */
  anterioresDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]>;
  /** As que aparecem na lista de jogos (filtro-de-jogos.ts), da mais perto para a mais longe. */
  jogos(filtro: FiltroDeJogos, agora: Date, limite: number): Promise<Partida[]>;
  quantasCriou(organizadorId: string, desde: Date): Promise<number>;
}

export const PARTIDAS = Symbol('Partidas');
