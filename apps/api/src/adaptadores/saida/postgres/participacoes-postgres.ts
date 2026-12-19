import { and, asc, count, eq, gt, inArray, lte, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { Participacoes } from '../../../aplicacao/portas/participacoes.js';
import type {
  Participacao,
  SituacaoDaParticipacao,
} from '../../../dominio/participacao/participacao.js';
import type { BancoPostgres } from './banco-postgres.js';
import { participacoes } from './esquema/participacoes.js';
import { FIM_DA_PARTIDA, partidas } from './esquema/partidas.js';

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
        },
      });
  }

  async quantasPediu(pessoaId: string, desde: Date): Promise<number> {
    const [{ total }] = await this.banco
      .atual()
      .select({ total: count() })
      .from(participacoes)
      .where(and(eq(participacoes.pessoaId, pessoaId), gt(participacoes.pedidoEm, desde)));
    return total;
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
