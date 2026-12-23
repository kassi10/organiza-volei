import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import type {
  MotivoDaRecusa,
  SituacaoDaParticipacao,
} from '../../../../dominio/participacao/participacao.js';
import type { Posicao } from '../../../../dominio/partida/posicao.js';
import { partidas } from './partidas.js';
import { pessoas } from './pessoas.js';

/** O lugar de cada pessoa em cada partida, com os pedidos e os convites. */
export const participacoes = pgTable(
  'participacoes',
  {
    partidaId: uuid('partida_id')
      .notNull()
      .references(() => partidas.id, { onDelete: 'cascade' }),
    pessoaId: uuid('pessoa_id')
      .notNull()
      .references(() => pessoas.id),
    situacao: text('situacao').$type<SituacaoDaParticipacao>().notNull(),
    posicoes: text('posicoes').array().$type<Posicao[]>().notNull(),
    mensagem: text('mensagem'),
    pedidoEm: timestamp('pedido_em', { withTimezone: true }),
    respondidoPor: uuid('respondido_por').references(() => pessoas.id),
    respondidoEm: timestamp('respondido_em', { withTimezone: true }),
    motivo: text('motivo').$type<MotivoDaRecusa>(),
    /** Quando ficou confirmado. */
    desde: timestamp('desde', { withTimezone: true }),
    convidadoPor: uuid('convidado_por').references(() => pessoas.id),
    convidadoEm: timestamp('convidado_em', { withTimezone: true }),
    convites: integer('convites').notNull().default(0),
  },
  (tabela) => [
    primaryKey({ columns: [tabela.partidaId, tabela.pessoaId] }),
    index('participacoes_pessoa_id').on(tabela.pessoaId),
    check(
      'participacoes_situacao_valida',
      sql`situacao IN ('pendente', 'confirmado', 'espera', 'recusado', 'cancelado', 'convidado', 'convite-recusado', 'convite-expirado', 'convite-cancelado', 'desistiu', 'desistiu-tarde', 'removido')`,
    ),
    check('participacoes_confirmado_tem_data', sql`situacao <> 'confirmado' OR desde IS NOT NULL`),
    check(
      'participacoes_convidado_tem_data',
      sql`situacao <> 'convidado' OR convidado_em IS NOT NULL`,
    ),
  ],
).enableRLS();
