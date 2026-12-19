import type { Transacao } from '../../../aplicacao/portas/transacao.js';
import type { BancoPostgres } from './banco-postgres.js';

export class TransacaoPostgres implements Transacao {
  constructor(private readonly banco: BancoPostgres) {}

  executar<T>(trabalho: () => Promise<T>): Promise<T> {
    return this.banco.emTransacao(trabalho);
  }
}
