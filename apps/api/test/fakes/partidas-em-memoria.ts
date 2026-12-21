import type { Partidas } from '../../src/aplicacao/portas/partidas.js';
import { apareceNaLista, type FiltroDeJogos } from '../../src/dominio/partida/filtro-de-jogos.js';
import { estaConfirmado, fimDa, type Partida } from '../../src/dominio/partida/partida.js';

export class PartidasEmMemoria implements Partidas {
  readonly todas: { partida: Partida; chave: string }[] = [];

  async criar(partida: Partida, chave: string): Promise<void> {
    if (await this.porChave(partida.organizadorId, chave)) {
      throw new Error('Chave repetida');
    }
    this.todas.push({ partida, chave });
  }

  async porChave(organizadorId: string, chave: string): Promise<Partida | null> {
    const achada = this.todas.find(
      (uma) => uma.partida.organizadorId === organizadorId && uma.chave === chave,
    );
    return achada?.partida ?? null;
  }

  async porCodigo(codigo: string): Promise<Partida | null> {
    return this.todas.find(({ partida }) => partida.codigo === codigo)?.partida ?? null;
  }

  async proximasDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]> {
    return this.daPessoa(pessoaId)
      .filter((partida) => fimDa(partida) > agora)
      .slice(0, limite);
  }

  async anterioresDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]> {
    return this.daPessoa(pessoaId)
      .filter((partida) => fimDa(partida) <= agora)
      .toReversed()
      .slice(0, limite);
  }

  async jogos(filtro: FiltroDeJogos, agora: Date, limite: number): Promise<Partida[]> {
    return this.emOrdem()
      .filter((partida) => apareceNaLista(partida, filtro, agora))
      .slice(0, limite);
  }

  async quantasCriou(organizadorId: string, desde: Date): Promise<number> {
    return this.todas.filter(
      ({ partida }) => partida.organizadorId === organizadorId && partida.criadaEm > desde,
    ).length;
  }

  private daPessoa(pessoaId: string): Partida[] {
    return this.emOrdem().filter(
      (uma) => uma.organizadorId === pessoaId || estaConfirmado(uma, pessoaId),
    );
  }

  private emOrdem(): Partida[] {
    return this.todas
      .map(({ partida }) => partida)
      .toSorted((a, b) => a.inicio.getTime() - b.inicio.getTime());
  }
}
