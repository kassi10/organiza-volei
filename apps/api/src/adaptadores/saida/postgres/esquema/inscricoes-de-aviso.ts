import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { pessoas } from './pessoas.js';

/** Os aparelhos em que cada pessoa permitiu notificações. */
export const inscricoesDeAviso = pgTable(
  'inscricoes_de_aviso',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pessoaId: uuid('pessoa_id')
      .notNull()
      .references(() => pessoas.id, { onDelete: 'cascade' }),
    endereco: text('endereco').notNull().unique(),
    p256dh: text('p256dh').notNull(),
    auth: text('auth').notNull(),
    /** A última vez em que o aparelho se inscreveu. */
    inscritaEm: timestamp('inscrita_em', { withTimezone: true }).notNull(),
  },
  (tabela) => [index('inscricoes_de_aviso_pessoa_id').on(tabela.pessoaId)],
).enableRLS();
