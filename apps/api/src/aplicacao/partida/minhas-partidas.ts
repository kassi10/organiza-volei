import type { Participacoes } from '../portas/participacoes.js';
import type { Partidas } from '../portas/partidas.js';
import type { Pessoas } from '../portas/pessoas.js';
import type { Relogio } from '../portas/relogio.js';
import { mostrarPartidas, type PartidaVista } from './partida-vista.js';

const LIMITE = 50;

interface Dependencias {
  relogio: Relogio;
  partidas: Partidas;
  participacoes: Participacoes;
  pessoas: Pessoas;
}

/** As que a pessoa organiza, joga ou espera jogar. O jogo em andamento ainda está nas próximas. */
export class MinhasPartidas {
  constructor(private readonly deps: Dependencias) {}

  async executar(
    pessoaId: string,
  ): Promise<{ proximas: PartidaVista[]; anteriores: PartidaVista[] }> {
    const { relogio, partidas } = this.deps;
    const agora = relogio.agora();
    const [proximas, anteriores] = await Promise.all([
      partidas.proximasDe(pessoaId, agora, LIMITE),
      partidas.anterioresDe(pessoaId, agora, LIMITE),
    ]);

    const vistas = await mostrarPartidas([...proximas, ...anteriores], pessoaId, this.deps, agora);
    return {
      proximas: vistas.slice(0, proximas.length),
      anteriores: vistas.slice(proximas.length),
    };
  }
}
