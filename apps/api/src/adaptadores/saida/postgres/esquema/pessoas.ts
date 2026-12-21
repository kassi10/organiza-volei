import { date, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const pessoas = pgTable(
  'pessoas',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull().unique(),
    googleSub: text('google_sub').unique(),
    nome: text('nome').notNull(),
    telefone: text('telefone').notNull(),
    dataDeNascimento: date('data_de_nascimento').notNull(),
    alturaCm: integer('altura_cm'),
    versaoDosTermos: text('versao_dos_termos').notNull(),
    termosAceitosEm: timestamp('termos_aceitos_em', { withTimezone: true }).notNull(),
    criadaEm: timestamp('criada_em', { withTimezone: true }).notNull().defaultNow(),
  },
  (tabela) => [index('pessoas_telefone').on(tabela.telefone)],
).enableRLS();
