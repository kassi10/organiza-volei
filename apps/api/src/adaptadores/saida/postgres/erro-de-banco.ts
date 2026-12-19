import type { PgDatabase } from 'drizzle-orm/pg-core';

/** Nos erros desta classe, o Postgres repete na mensagem o valor que recusou. */
const CLASSE_DE_DADO_INVALIDO = '22';

/**
 * Um erro do banco sem nenhum dado da consulta. O erro do Drizzle leva os parâmetros na
 * mensagem, e assim um e-mail ou telefone iria parar nos registros do servidor.
 */
export class ErroDeBanco extends Error {
  readonly codigo: string | null;

  constructor(original: unknown) {
    const { code, message } = original as { code?: string; message?: string };
    const codigo = code ?? null;
    super(
      codigo?.startsWith(CLASSE_DE_DADO_INVALIDO)
        ? `O banco recusou um valor (${codigo})`
        : `O banco recusou a consulta (${codigo ?? 'sem código'}): ${message}`,
    );
    this.name = 'ErroDeBanco';
    this.codigo = codigo;
  }
}

/** Faz todas as consultas deste banco, ou desta transação, falharem com ErroDeBanco. */
export function semDadosNosErros<T extends PgDatabase<any, any, any>>(banco: T): T {
  const sessao = banco._.session;
  const preparar = sessao.prepareQuery.bind(sessao);

  sessao.prepareQuery = ((...argumentos: Parameters<typeof preparar>) => {
    const consulta = preparar(...argumentos);
    const executar = consulta.execute.bind(consulta);
    consulta.execute = async (valores) => {
      try {
        return await executar(valores);
      } catch (erro) {
        throw new ErroDeBanco((erro as Error).cause ?? erro);
      }
    };
    return consulta;
  }) as typeof sessao.prepareQuery;

  return banco;
}
