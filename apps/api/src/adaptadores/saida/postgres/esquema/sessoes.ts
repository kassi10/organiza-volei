import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { pessoas } from './pessoas.js';

export const sessoes = pgTable(
  'sessoes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pessoaId: uuid('pessoa_id')
      .notNull()
      .references(() => pessoas.id, { onDelete: 'cascade' }),
    hash: text('hash').notNull().unique(),
    criadaEm: timestamp('criada_em', { withTimezone: true }).notNull().defaultNow(),
    usadaEm: timestamp('usada_em', { withTimezone: true }).notNull(),
    expiraEm: timestamp('expira_em', { withTimezone: true }).notNull(),
  },
  (tabela) => [index('sessoes_pessoa_id').on(tabela.pessoaId)],
).enableRLS();
