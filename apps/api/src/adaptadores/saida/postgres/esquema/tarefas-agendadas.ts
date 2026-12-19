import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const tarefasAgendadas = pgTable(
  'tarefas_agendadas',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tipo: text('tipo').notNull(),
    chave: text('chave'),
    venceEm: timestamp('vence_em', { withTimezone: true }).notNull(),
    dados: jsonb('dados').$type<Record<string, unknown>>().notNull().default({}),
    situacao: text('situacao', { enum: ['pendente', 'feita', 'falhou', 'cancelada'] })
      .notNull()
      .default('pendente'),
    tentativas: integer('tentativas').notNull().default(0),
    ultimoErro: text('ultimo_erro'),
    criadaEm: timestamp('criada_em', { withTimezone: true }).notNull().defaultNow(),
    executadaEm: timestamp('executada_em', { withTimezone: true }),
  },
  (tabela) => [
    uniqueIndex('tarefas_agendadas_chave_pendente')
      .on(tabela.chave)
      .where(sql`situacao = 'pendente'`),
    index('tarefas_agendadas_situacao_vence_em').on(tabela.situacao, tabela.venceEm),
    check(
      'tarefas_agendadas_situacao_valida',
      sql`situacao IN ('pendente', 'feita', 'falhou', 'cancelada')`,
    ),
  ],
).enableRLS();
