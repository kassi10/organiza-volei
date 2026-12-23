import { and, asc, count, eq, gt, inArray, lt, lte, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { DesistenciaTardia, Participacoes } from '../../../aplicacao/portas/participacoes.js';
import type { LugarEmPartida } from '../../../dominio/participacao/outras.js';
import type {
  Participacao,
  SituacaoDaParticipacao,
} from '../../../dominio/participacao/participacao.js';
import type { BancoPostgres } from './banco-postgres.js';
import { desistenciasTardias } from './esquema/desistencias-tardias.js';
import { participacoes } from './esquema/participacoes.js';
import { FIM_DA_PARTIDA, partidas } from './esquema/partidas.js';
import { pedidosFeitos } from './esquema/pedidos-feitos.js';

const GUARDADOS_POR_MS = 2 * 24 * 60 * 60_000;

export class ParticipacoesPostgres implements Participacoes {
  constructor(private readonly banco: BancoPostgres) {}

  async da(partidaId: string, pessoaId: string): Promise<Participacao | null> {
    return (await this.daPessoa(pessoaId, [partidaId])).get(partidaId) ?? null;
  }

  async daPessoa(
    pessoaId: string,
    partidaIds: readonly string[],
  ): Promise<Map<string, Participacao>> {
    if (partidaIds.length === 0) {
      return new Map();
    }
    const linhas = await this.banco
      .atual()
      .select()
      .from(participacoes)
      .where(
        and(
          eq(participacoes.pessoaId, pessoaId),
          inArray(participacoes.partidaId, [...partidaIds]),
        ),
      );
    return new Map(linhas.map((linha) => [linha.partidaId, linha]));
  }

  async nasPartidas(
    partidaIds: readonly string[],
    situacoes: readonly SituacaoDaParticipacao[],
  ): Promise<Participacao[]> {
    if (partidaIds.length === 0) {
      return [];
    }
    return this.banco
      .atual()
      .select()
      .from(participacoes)
      .where(
        and(
          inArray(participacoes.partidaId, [...partidaIds]),
          inArray(participacoes.situacao, [...situacoes]),
        ),
      )
      .orderBy(asc(participacoes.pedidoEm), asc(participacoes.pessoaId));
  }

  async emAberto(pessoaIds: readonly string[], agora: Date): Promise<LugarEmPartida[]> {
    if (pessoaIds.length === 0) {
      return [];
    }
    const { id, codigo, modalidade, formato, inicio, duracaoMin, prazoParaFechar } = partidas;
    return this.banco
      .atual()
      .select({
        partida: { id, codigo, modalidade, formato, inicio, duracaoMin, prazoParaFechar },
        minha: participacoes,
      })
      .from(participacoes)
      .innerJoin(partidas, eq(partidas.id, participacoes.partidaId))
      .where(
        and(
          inArray(participacoes.pessoaId, [...pessoaIds]),
          inArray(participacoes.situacao, ['confirmado', 'pendente', 'espera', 'convidado']),
          gt(FIM_DA_PARTIDA, agora),
        ),
      )
      .orderBy(asc(inicio), asc(id), asc(participacoes.pessoaId));
  }

  async salvar(novas: readonly Participacao[]): Promise<void> {
    if (novas.length === 0) {
      return;
    }
    await this.banco
      .atual()
      .insert(participacoes)
      .values([...novas])
      .onConflictDoUpdate({
        target: [participacoes.partidaId, participacoes.pessoaId],
        set: {
          situacao: sql`excluded.situacao`,
          posicoes: sql`excluded.posicoes`,
          mensagem: sql`excluded.mensagem`,
          pedidoEm: sql`excluded.pedido_em`,
          respondidoPor: sql`excluded.respondido_por`,
          respondidoEm: sql`excluded.respondido_em`,
          motivo: sql`excluded.motivo`,
          desde: sql`excluded.desde`,
          convidadoPor: sql`excluded.convidado_por`,
          convidadoEm: sql`excluded.convidado_em`,
          convites: sql`excluded.convites`,
        },
      });
  }

  async pedidosFeitos(pessoaId: string, desde: Date): Promise<string[]> {
    const linhas = await this.banco
      .atual()
      .select({ partidaId: pedidosFeitos.partidaId })
      .from(pedidosFeitos)
      .where(and(eq(pedidosFeitos.pessoaId, pessoaId), gt(pedidosFeitos.feitoEm, desde)));
    return linhas.map(({ partidaId }) => partidaId);
  }

  /** Aproveita para apagar os da pessoa que já não entram em nenhuma conta. */
  async registrarPedido(pessoaId: string, partidaId: string, agora: Date): Promise<void> {
    const antigos = new Date(agora.getTime() - GUARDADOS_POR_MS);
    const banco = this.banco.atual();
    await banco
      .delete(pedidosFeitos)
      .where(and(eq(pedidosFeitos.pessoaId, pessoaId), lt(pedidosFeitos.feitoEm, antigos)));
    await banco.insert(pedidosFeitos).values({ pessoaId, partidaId, feitoEm: agora });
  }

  async registrarDesistenciaTardia(desistencia: DesistenciaTardia): Promise<void> {
    await this.banco.atual().insert(desistenciasTardias).values(desistencia);
  }

  async companheirosDe(pessoaId: string, agora: Date): Promise<Map<string, Date | null>> {
    const { rows } = await this.banco.atual().execute<{
      pessoa: string;
      ultimo: number | null;
    }>(sql`
      WITH gente AS (
        SELECT partida_id, pessoa_id FROM participacoes WHERE situacao = 'confirmado'
        UNION
        SELECT partida_id, pessoa_id FROM co_organizadores
        UNION
        SELECT id, organizador_id FROM partidas
      )
      SELECT outra.pessoa_id AS pessoa,
        (extract(epoch FROM max(inicio) FILTER (WHERE inicio <= ${agora.toISOString()}::timestamptz))
          * 1000)::float8 AS ultimo
      FROM gente AS eu
      JOIN gente AS outra USING (partida_id)
      JOIN partidas ON partidas.id = partida_id
      WHERE eu.pessoa_id = ${pessoaId} AND outra.pessoa_id <> ${pessoaId}
      GROUP BY outra.pessoa_id`);
    return new Map(
      rows.map(({ pessoa, ultimo }) => [pessoa, ultimo === null ? null : new Date(ultimo)]),
    );
  }

  /** A mesma regra de foiCumprida, em SQL. */
  async jogosCumpridos(pessoaIds: readonly string[], agora: Date): Promise<Map<string, number>> {
    if (pessoaIds.length === 0) {
      return new Map();
    }
    const banco = this.banco.atual();
    const outras = alias(participacoes, 'outras');
    const confirmados = banco
      .select({ total: count() })
      .from(outras)
      .where(and(eq(outras.partidaId, partidas.id), eq(outras.situacao, 'confirmado')));
    const linhas = await banco
      .select({ pessoaId: participacoes.pessoaId, total: count() })
      .from(participacoes)
      .innerJoin(partidas, eq(partidas.id, participacoes.partidaId))
      .where(
        and(
          inArray(participacoes.pessoaId, [...pessoaIds]),
          eq(participacoes.situacao, 'confirmado'),
          lte(FIM_DA_PARTIDA, agora),
          lte(partidas.minimo, confirmados),
        ),
      )
      .groupBy(participacoes.pessoaId);
    return new Map(linhas.map(({ pessoaId, total }) => [pessoaId, total]));
  }
}
