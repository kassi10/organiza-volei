import { index, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';

/** A hora de cada aviso enviado por e-mail nas últimas 24 horas, sem dizer para quem (D-100). */
export const emailsDeAviso = pgTable(
  'emails_de_aviso',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    enviadoEm: timestamp('enviado_em', { withTimezone: true }).notNull(),
  },
  (tabela) => [index('emails_de_aviso_enviado_em').on(tabela.enviadoEm)],
).enableRLS();
