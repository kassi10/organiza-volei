import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { partidas } from './partidas.js';
import { pessoas } from './pessoas.js';

/** Fica à parte do lugar na partida, porque um pedido novo substitui o lugar (RN-47 e D-125). */
export const desistenciasTardias = pgTable(
  'desistencias_tardias',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pessoaId: uuid('pessoa_id')
      .notNull()
      .references(() => pessoas.id, { onDelete: 'cascade' }),
    partidaId: uuid('partida_id')
      .notNull()
      .references(() => partidas.id, { onDelete: 'cascade' }),
    desistiuEm: timestamp('desistiu_em', { withTimezone: true }).notNull(),
    /** O que a pessoa quis explicar (RN-79). */
    justificativa: text('justificativa'),
  },
  (tabela) => [index('desistencias_tardias_pessoa').on(tabela.pessoaId)],
).enableRLS();
