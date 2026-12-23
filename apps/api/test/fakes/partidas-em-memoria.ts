import type { AvisosFeitos, Partidas } from '../../src/aplicacao/portas/partidas.js';
import type { Participacao } from '../../src/dominio/participacao/participacao.js';
import { apareceNaLista, type FiltroDeJogos } from '../../src/dominio/partida/filtro-de-jogos.js';
import {
  type CoOrganizador,
  ehAdmin,
  fimDa,
  type Partida,
} from '../../src/dominio/partida/partida.js';

export class PartidasEmMemoria implements Partidas {
  private readonly guardadas: { partida: Partida; chave: string }[] = [];
  private readonly avisos = new Map<string, AvisosFeitos>();
  /** Quem mexe nelas é ParticipacoesEmMemoria. */
  participacoes: Participacao[] = [];

  get todas(): Partida[] {
    return this.guardadas.map(({ partida }) => ({
      ...partida,
      confirmados: this.participacoes
        .filter(({ partidaId, situacao }) => partidaId === partida.id && situacao === 'confirmado')
        .map(({ pessoaId, posicoes, desde }) => ({ pessoaId, posicoes, desde: desde! })),
      convidados: this.participacoes
        .filter(({ partidaId, situacao }) => partidaId === partida.id && situacao === 'convidado')
        .map(({ pessoaId, convidadoEm }) => ({ pessoaId, convidadoEm: convidadoEm! })),
    }));
  }

  async criar(partida: Partida, chave: string): Promise<void> {
    if (await this.porChave(partida.organizadorId, chave)) {
      throw new Error('Chave repetida');
    }
    this.guardadas.push({ partida, chave });
    for (const confirmado of partida.confirmados) {
      this.participacoes.push({
        ...confirmado,
        partidaId: partida.id,
        situacao: 'confirmado',
        mensagem: null,
        pedidoEm: null,
        respondidoPor: null,
        respondidoEm: null,
        motivo: null,
        convidadoPor: null,
        convidadoEm: null,
        convites: 0,
      });
    }
  }

  async porChave(organizadorId: string, chave: string): Promise<Partida | null> {
    const i = this.guardadas.findIndex(
      (uma) => uma.partida.organizadorId === organizadorId && uma.chave === chave,
    );
    return this.todas[i] ?? null;
  }

  async porCodigo(codigo: string): Promise<Partida | null> {
    return this.todas.find((partida) => partida.codigo === codigo) ?? null;
  }

  async travar(codigo: string): Promise<Partida | null> {
    return this.porCodigo(codigo);
  }

  async proximasDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]> {
    return this.emOrdem()
      .filter((partida) => fimDa(partida) > agora)
      .filter(
        (partida) =>
          this.organizaOuJoga(partida, pessoaId) ||
          (partida.inicio > agora &&
            this.esta(partida, pessoaId, 'pendente', 'espera', 'convidado')),
      )
      .slice(0, limite);
  }

  async anterioresDe(pessoaId: string, agora: Date, limite: number): Promise<Partida[]> {
    return this.emOrdem()
      .filter((partida) => fimDa(partida) <= agora && this.organizaOuJoga(partida, pessoaId))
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
      (partida) => partida.organizadorId === organizadorId && partida.criadaEm > desde,
    ).length;
  }

  async naoComecaram(agora: Date): Promise<Partida[]> {
    return this.emOrdem().filter((partida) => partida.inicio > agora);
  }

  async salvarCoOrganizadores(partidaId: string, lista: readonly CoOrganizador[]): Promise<void> {
    this.guardadas.find(({ partida }) => partida.id === partidaId)!.partida.coOrganizadores = [
      ...lista,
    ];
  }

  async passarOrganizacao(partidaId: string, pessoaId: string): Promise<void> {
    const { partida } = this.guardadas.find((uma) => uma.partida.id === partidaId)!;
    partida.organizadorId = pessoaId;
    partida.coOrganizadores = partida.coOrganizadores.filter((um) => um.pessoaId !== pessoaId);
  }

  async avisosDosPedidos(partidaId: string): Promise<AvisosFeitos> {
    return this.avisos.get(partidaId) ?? { avisadosEm: null, lembradosEm: null };
  }

  async marcarAvisosDosPedidos(partidaId: string, feitos: Partial<AvisosFeitos>): Promise<void> {
    this.avisos.set(partidaId, { ...(await this.avisosDosPedidos(partidaId)), ...feitos });
  }

  private organizaOuJoga(partida: Partida, pessoaId: string): boolean {
    return ehAdmin(partida, pessoaId) || this.esta(partida, pessoaId, 'confirmado');
  }

  private esta(
    partida: Partida,
    pessoaId: string,
    ...situacoes: Participacao['situacao'][]
  ): boolean {
    return this.participacoes.some(
      (uma) =>
        uma.partidaId === partida.id &&
        uma.pessoaId === pessoaId &&
        situacoes.includes(uma.situacao),
    );
  }

  private emOrdem(): Partida[] {
    return this.todas.toSorted((a, b) => a.inicio.getTime() - b.inicio.getTime());
  }
}
