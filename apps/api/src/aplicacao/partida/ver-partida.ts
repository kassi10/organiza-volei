import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import { mostrarPartidas, type PartidaVista } from './partida-vista.js';

const CODIGO = /^[a-z2-9]{10}$/;

interface Dependencias {
  relogio: Relogio;
  partidas: Partidas;
  pessoas: Pessoas;
}

/** Quem tem o link vê a partida, mesmo a privada (RN-12) e mesmo sem login (RN-02). */
export class VerPartida {
  constructor(private readonly deps: Dependencias) {}

  async executar(codigo: string, quemVe: string | null): Promise<PartidaVista> {
    const { relogio, partidas, pessoas } = this.deps;
    const partida = CODIGO.test(codigo) ? await partidas.porCodigo(codigo) : null;
    if (!partida) {
      throw new ErroDeRegra('PARTIDA_NAO_ENCONTRADA');
    }
    const [vista] = await mostrarPartidas([partida], quemVe, pessoas, relogio.agora());
    return vista;
  }
}
