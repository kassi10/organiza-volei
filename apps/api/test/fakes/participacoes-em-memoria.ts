import type { DesistenciaTardia, Participacoes } from '../../src/aplicacao/portas/participacoes.js';
import type { LugarEmPartida } from '../../src/dominio/participacao/outras.js';
import type {
  Participacao,
  SituacaoDaParticipacao,
} from '../../src/dominio/participacao/participacao.js';
import { naOrdemDoPedido } from '../../src/dominio/participacao/responder.js';
import { adminsDa, estaConfirmado, fimDa, foiCumprida } from '../../src/dominio/partida/partida.js';
import type { PartidasEmMemoria } from './partidas-em-memoria.js';

/** Como no banco: quem está confirmado na partida é quem tem uma participação confirmada. */
export class ParticipacoesEmMemoria implements Participacoes {
  private readonly feitos: { pessoaId: string; partidaId: string; feitoEm: Date }[] = [];

  readonly desistencias: DesistenciaTardia[] = [];

  constructor(private readonly partidas: PartidasEmMemoria) {}

  async da(partidaId: string, pessoaId: string): Promise<Participacao | null> {
    return (await this.daPessoa(pessoaId, [partidaId])).get(partidaId) ?? null;
  }

  async daPessoa(
    pessoaId: string,
    partidaIds: readonly string[],
  ): Promise<Map<string, Participacao>> {
    const achadas = this.partidas.participacoes.filter(
      (uma) => uma.pessoaId === pessoaId && partidaIds.includes(uma.partidaId),
    );
    return new Map(achadas.map((uma) => [uma.partidaId, uma]));
  }

  async nasPartidas(
    partidaIds: readonly string[],
    situacoes: readonly SituacaoDaParticipacao[],
  ): Promise<Participacao[]> {
    return this.partidas.participacoes
      .filter((uma) => partidaIds.includes(uma.partidaId) && situacoes.includes(uma.situacao))
      .toSorted(naOrdemDoPedido);
  }

  async emAberto(pessoaIds: readonly string[], agora: Date): Promise<LugarEmPartida[]> {
    const abertas = ['confirmado', 'pendente', 'espera', 'convidado'];
    return this.partidas.todas
      .filter((partida) => fimDa(partida) > agora)
      .toSorted((a, b) => a.inicio.getTime() - b.inicio.getTime())
      .flatMap((partida) =>
        this.partidas.participacoes
          .filter(
            (uma) =>
              uma.partidaId === partida.id &&
              pessoaIds.includes(uma.pessoaId) &&
              abertas.includes(uma.situacao),
          )
          .toSorted((a, b) => (a.pessoaId < b.pessoaId ? -1 : 1))
          .map((minha) => ({ partida, minha })),
      );
  }

  async salvar(participacoes: readonly Participacao[]): Promise<void> {
    for (const nova of participacoes) {
      this.partidas.participacoes = [
        ...this.partidas.participacoes.filter(
          (uma) => uma.partidaId !== nova.partidaId || uma.pessoaId !== nova.pessoaId,
        ),
        nova,
      ];
    }
  }

  async pedidosFeitos(pessoaId: string, desde: Date): Promise<string[]> {
    return this.feitos
      .filter((um) => um.pessoaId === pessoaId && um.feitoEm > desde)
      .map(({ partidaId }) => partidaId);
  }

  async registrarPedido(pessoaId: string, partidaId: string, agora: Date): Promise<void> {
    this.feitos.push({ pessoaId, partidaId, feitoEm: agora });
  }

  async registrarDesistenciaTardia(desistencia: DesistenciaTardia): Promise<void> {
    this.desistencias.push(desistencia);
  }

  async companheirosDe(pessoaId: string, agora: Date): Promise<Map<string, Date | null>> {
    const juntos = new Map<string, Date | null>();
    for (const partida of this.partidas.todas) {
      const gente = [...adminsDa(partida), ...partida.confirmados.map((um) => um.pessoaId)];
      for (const id of gente.includes(pessoaId) ? gente : []) {
        const antes = juntos.get(id) ?? null;
        const { inicio } = partida;
        juntos.set(id, inicio <= agora && (!antes || inicio > antes) ? inicio : antes);
      }
    }
    juntos.delete(pessoaId);
    return juntos;
  }

  async jogosCumpridos(pessoaIds: readonly string[], agora: Date): Promise<Map<string, number>> {
    const cumpridas = this.partidas.todas.filter((partida) => foiCumprida(partida, agora));
    const totais = pessoaIds.map(
      (id) => [id, cumpridas.filter((partida) => estaConfirmado(partida, id)).length] as const,
    );
    return new Map(totais.filter(([, total]) => total > 0));
  }
}
