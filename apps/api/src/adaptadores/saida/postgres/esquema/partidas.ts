import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import type {
  Categoria,
  Formato,
  JeitoDeJogar,
  Modalidade,
  Nivel,
} from '../../../../dominio/partida/opcoes.js';
import { pessoas } from './pessoas.js';

/** A situação não fica aqui: ela é calculada na hora (dominio/partida/situacao.ts). */
export const partidas = pgTable(
  'partidas',
  {
    id: uuid('id').primaryKey(),
    codigo: text('codigo').notNull().unique(),
    organizadorId: uuid('organizador_id')
      .notNull()
      .references(() => pessoas.id),
    /** Vem do celular de quem cria, para a mesma partida não ser criada duas vezes. */
    chave: uuid('chave').notNull(),
    cidade: text('cidade').$type<'Chapecó'>().notNull(),
    modalidade: text('modalidade').$type<Modalidade>().notNull(),
    categoria: text('categoria').$type<Categoria>().notNull(),
    /** Os dois vazios: nível livre. */
    nivelDe: text('nivel_de').$type<Nivel>(),
    nivelAte: text('nivel_ate').$type<Nivel>(),
    formato: text('formato').$type<Formato>().notNull(),
    jeitoDeJogar: text('jeito_de_jogar').$type<JeitoDeJogar>(),
    bloqueioContaToque: boolean('bloqueio_conta_toque'),
    usaLibero: boolean('usa_libero'),
    outrasRegras: text('outras_regras'),
    inicio: timestamp('inicio', { withTimezone: true }).notNull(),
    duracaoMin: integer('duracao_min').notNull(),
    /** Vazia: local a definir (RN-57). */
    quadra: text('quadra'),
    endereco: text('endereco'),
    vagas: integer('vagas').notNull(),
    minimo: integer('minimo').notNull(),
    prazoParaFechar: timestamp('prazo_para_fechar', { withTimezone: true }).notNull(),
    prazoParaDesistir: timestamp('prazo_para_desistir', { withTimezone: true }).notNull(),
    precoCentavos: integer('preco_centavos'),
    orientacoes: text('orientacoes'),
    publica: boolean('publica').notNull(),
    criadaEm: timestamp('criada_em', { withTimezone: true }).notNull(),
    /** A última vez em que os admins foram avisados e lembrados dos pedidos (RN-63 e RN-70). */
    pedidosAvisadosEm: timestamp('pedidos_avisados_em', { withTimezone: true }),
    pedidosLembradosEm: timestamp('pedidos_lembrados_em', { withTimezone: true }),
  },
  (tabela) => [
    // Também serve para buscar as partidas de um organizador.
    unique('partidas_organizador_chave').on(tabela.organizadorId, tabela.chave),
    index('partidas_inicio').on(tabela.inicio),
    check('partidas_minimo_cabe', sql`${tabela.minimo} <= ${tabela.vagas}`),
  ],
).enableRLS();

export const FIM_DA_PARTIDA = sql`${partidas.inicio} + make_interval(mins => ${partidas.duracaoMin})`;
