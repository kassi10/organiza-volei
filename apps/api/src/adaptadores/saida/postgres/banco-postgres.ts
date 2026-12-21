import { AsyncLocalStorage } from 'node:async_hooks';
import { Logger } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { semDadosNosErros } from './erro-de-banco.js';

type Banco = NodePgDatabase;
type TransacaoAberta = Parameters<Parameters<Banco['transaction']>[0]>[0];

export type BancoOuTransacao = Banco | TransacaoAberta;

/**
 * Conexões com o Postgres. Os repositórios sempre usam `atual()`, e assim entram na transação
 * aberta sem que a aplicação passe nada para eles.
 */
export class BancoPostgres {
  private readonly logger = new Logger(BancoPostgres.name);
  private readonly conexoes: pg.Pool;
  private readonly transacaoAberta = new AsyncLocalStorage<TransacaoAberta>();
  private readonly raiz: Banco;

  constructor(url: string) {
    this.conexoes = new pg.Pool({ connectionString: url });
    // Sem isto, uma conexão parada que o servidor derruba encerraria o processo inteiro.
    this.conexoes.on('error', (erro) => {
      this.logger.error(`Conexão parada com o banco caiu: ${erro.message}`);
    });
    this.raiz = semDadosNosErros(drizzle(this.conexoes));
  }

  /** A transação aberta neste fluxo ou, se não houver, o banco. */
  atual(): BancoOuTransacao {
    return this.transacaoAberta.getStore() ?? this.raiz;
  }

  /** Roda o trabalho numa transação. Se já houver uma aberta neste fluxo, usa a mesma. */
  emTransacao<T>(trabalho: () => Promise<T>): Promise<T> {
    if (this.transacaoAberta.getStore()) {
      return trabalho();
    }
    return this.raiz.transaction((transacao) =>
      this.transacaoAberta.run(semDadosNosErros(transacao), trabalho),
    );
  }

  async encerrar(): Promise<void> {
    await this.conexoes.end();
  }
}
