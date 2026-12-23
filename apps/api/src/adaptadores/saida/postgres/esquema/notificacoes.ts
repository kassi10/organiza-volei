import { index, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { DadosDaNotificacao, TipoDeNotificacao } from '../../../../aplicacao/portas/sino.js';
import { partidas } from './partidas.js';
import { pessoas } from './pessoas.js';

/** O sino de cada pessoa. Guarda o fato, e o texto é montado na leitura (RN-133). */
export const notificacoes = pgTable(
  'notificacoes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pessoaId: uuid('pessoa_id')
      .notNull()
      .references(() => pessoas.id, { onDelete: 'cascade' }),
    codigo: text('codigo')
      .notNull()
      .references(() => partidas.codigo, { onDelete: 'cascade' }),
    tipo: text('tipo').$type<TipoDeNotificacao>().notNull(),
    quem: uuid('quem').references(() => pessoas.id, { onDelete: 'set null' }),
    dados: jsonb('dados').$type<DadosDaNotificacao>().notNull(),
    criadaEm: timestamp('criada_em', { withTimezone: true }).notNull(),
    lidaEm: timestamp('lida_em', { withTimezone: true }),
  },
  (tabela) => [
    index('notificacoes_pessoa_criada_em').on(tabela.pessoaId, tabela.criadaEm),
    index('notificacoes_criada_em').on(tabela.criadaEm),
  ],
).enableRLS();
