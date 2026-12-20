import { index, pgTable, primaryKey, timestamp, uuid } from 'drizzle-orm/pg-core';
import { partidas } from './partidas.js';
import { pessoas } from './pessoas.js';

/** Quem ajuda o organizador (RN-21). Pode jogar ou não: a vaga fica em participacoes. */
export const coOrganizadores = pgTable(
  'co_organizadores',
  {
    partidaId: uuid('partida_id')
      .notNull()
      .references(() => partidas.id, { onDelete: 'cascade' }),
    pessoaId: uuid('pessoa_id')
      .notNull()
      .references(() => pessoas.id),
    desde: timestamp('desde', { withTimezone: true }).notNull(),
  },
  (tabela) => [
    primaryKey({ columns: [tabela.partidaId, tabela.pessoaId] }),
    index('co_organizadores_pessoa_id').on(tabela.pessoaId),
  ],
).enableRLS();
