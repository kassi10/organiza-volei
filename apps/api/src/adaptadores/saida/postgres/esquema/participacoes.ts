import { index, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { Posicao } from '../../../../dominio/partida/posicao.js';
import { partidas } from './partidas.js';
import { pessoas } from './pessoas.js';

/** Quem está em cada partida. Os pedidos, os convites e a lista de espera também virão para cá. */
export const participacoes = pgTable(
  'participacoes',
  {
    partidaId: uuid('partida_id')
      .notNull()
      .references(() => partidas.id, { onDelete: 'cascade' }),
    pessoaId: uuid('pessoa_id')
      .notNull()
      .references(() => pessoas.id),
    situacao: text('situacao').$type<'confirmado'>().notNull(),
    posicoes: text('posicoes').array().$type<Posicao[]>().notNull(),
    desde: timestamp('desde', { withTimezone: true }).notNull(),
  },
  (tabela) => [
    primaryKey({ columns: [tabela.partidaId, tabela.pessoaId] }),
    index('participacoes_pessoa_id').on(tabela.pessoaId),
  ],
).enableRLS();
