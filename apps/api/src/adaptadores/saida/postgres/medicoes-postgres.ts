import { and, count, countDistinct, gt, lte, ne, type SQL, sql } from 'drizzle-orm';
import type { AnyPgColumn, PgTable } from 'drizzle-orm/pg-core';
import type { Janela, Medicoes } from '../../../aplicacao/portas/medicoes.js';
import type { BancoPostgres } from './banco-postgres.js';
import { participacoes } from './esquema/participacoes.js';
import { partidas } from './esquema/partidas.js';
import { pessoas } from './esquema/pessoas.js';
import { sessoes } from './esquema/sessoes.js';

/** As contagens do painel do root (D-120). */
export class MedicoesPostgres implements Medicoes {
  constructor(private readonly banco: BancoPostgres) {}

  cadastros(): Promise<number> {
    return this.contar(pessoas);
  }

  cadastrosNa(janela: Janela): Promise<number> {
    return this.contar(pessoas, na(pessoas.criadaEm, janela));
  }

  async ativosDesde(depoisDe: Date): Promise<number> {
    const [{ total }] = await this.banco
      .atual()
      .select({ total: countDistinct(sessoes.pessoaId) })
      .from(sessoes)
      .where(gt(sessoes.usadaEm, depoisDe));
    return total;
  }

  partidasCriadasNa(janela: Janela): Promise<number> {
    return this.contar(partidas, na(partidas.criadaEm, janela));
  }

  async organizadores(): Promise<{ total: number; recorrentes: number }> {
    const banco = this.banco.atual();
    const porOrganizador = banco
      .select({ criadas: count().as('criadas') })
      .from(partidas)
      .groupBy(partidas.organizadorId)
      .as('por_organizador');
    const [linha] = await banco
      .select({
        total: count(),
        recorrentes: sql<number>`count(*) filter (where ${porOrganizador.criadas} > 1)`.mapWith(
          Number,
        ),
      })
      .from(porOrganizador);
    return linha;
  }

  pedidosFeitosNa(janela: Janela): Promise<number> {
    return this.contar(participacoes, na(participacoes.pedidoEm, janela));
  }

  /**
   * Todo pedido respondido que não foi recusado, mesmo que a pessoa tenha saído depois. Convidar um
   * fixo apaga a resposta antiga, e por isso o convite de quem foi recusado não conta (RN-33).
   */
  pedidosAprovadosNa(janela: Janela): Promise<number> {
    return this.contar(
      participacoes,
      and(na(participacoes.respondidoEm, janela), ne(participacoes.situacao, 'recusado')),
    );
  }

  private async contar(tabela: PgTable, condicao?: SQL): Promise<number> {
    const [{ total }] = await this.banco
      .atual()
      .select({ total: count() })
      .from(tabela)
      .where(condicao);
    return total;
  }
}

function na(coluna: AnyPgColumn, { de, ate }: Janela): SQL | undefined {
  return and(gt(coluna, de), ate ? lte(coluna, ate) : undefined);
}
