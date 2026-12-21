import { index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/** O e-mail e os hashes somem depois de 24 horas. As datas ficam (D-36). */
export const codigosDeLogin = pgTable(
  'codigos_de_login',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email'),
    hash: text('hash'),
    hashDoIp: text('hash_do_ip'),
    tentativas: integer('tentativas').notNull().default(0),
    criadoEm: timestamp('criado_em', { withTimezone: true }).notNull(),
    expiraEm: timestamp('expira_em', { withTimezone: true }).notNull(),
    usadoEm: timestamp('usado_em', { withTimezone: true }),
  },
  (tabela) => [
    index('codigos_de_login_email_criado_em').on(tabela.email, tabela.criadoEm),
    index('codigos_de_login_criado_em').on(tabela.criadoEm),
  ],
).enableRLS();
