import { index, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';
import { partidas } from './partidas.js';
import { pessoas } from './pessoas.js';

/** Cada pedido das últimas 24 horas, até os cancelados e repetidos, para o limite (RN-122). */
export const pedidosFeitos = pgTable(
  'pedidos_feitos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pessoaId: uuid('pessoa_id')
      .notNull()
      .references(() => pessoas.id, { onDelete: 'cascade' }),
    partidaId: uuid('partida_id')
      .notNull()
      .references(() => partidas.id, { onDelete: 'cascade' }),
    feitoEm: timestamp('feito_em', { withTimezone: true }).notNull(),
  },
  (tabela) => [index('pedidos_feitos_pessoa').on(tabela.pessoaId, tabela.feitoEm)],
).enableRLS();
