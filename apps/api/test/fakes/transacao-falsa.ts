import type { Transacao } from '../../src/aplicacao/portas/transacao.js';

/** Só executa o trabalho, sem desfazer nada. O rollback é testado com o Postgres de verdade. */
export class TransacaoFalsa implements Transacao {
  executar<T>(trabalho: () => Promise<T>): Promise<T> {
    return trabalho();
  }
}
