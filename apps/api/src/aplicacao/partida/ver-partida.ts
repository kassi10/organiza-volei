import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import { acharPartida } from './achar-partida.js';
import { mostrarPartidas, type PartidaVista } from './partida-vista.js';

interface Dependencias {
  relogio: Relogio;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
}

/** Quem tem o link vê a partida, mesmo a privada (RN-12) e mesmo sem login (RN-02). */
export class VerPartida {
  constructor(private readonly deps: Dependencias) {}

  async executar(codigo: string, quemVe: string | null): Promise<PartidaVista> {
    const { relogio, partidas } = this.deps;
    const partida = await acharPartida(codigo, (valido) => partidas.porCodigo(valido));
    const [vista] = await mostrarPartidas([partida], quemVe, this.deps, relogio.agora());
    return vista;
  }
}
