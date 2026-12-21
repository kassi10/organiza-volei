import {
  type DiaDoFiltro,
  type FiltroDeJogos,
  intervaloDo,
} from '../../dominio/partida/filtro-de-jogos.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import { mostrarPartidas, type PartidaVista } from './partida-vista.js';

const LIMITE = 100;

export interface PedidoDeJogos extends Omit<FiltroDeJogos, 'quando'> {
  dia: DiaDoFiltro | null;
}

interface Dependencias {
  relogio: Relogio;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
}

/** A lista de jogos é igual para todos, com ou sem login, e nunca tem nomes (RN-02 e RN-06). */
export class ListarJogos {
  constructor(private readonly deps: Dependencias) {}

  async executar({ dia, ...filtro }: PedidoDeJogos): Promise<PartidaVista[]> {
    const { relogio, partidas } = this.deps;
    const agora = relogio.agora();
    const quando = dia && intervaloDo(dia, agora);
    const jogos = await partidas.jogos({ ...filtro, quando }, agora, LIMITE);
    return mostrarPartidas(jogos, null, this.deps, agora);
  }
}
