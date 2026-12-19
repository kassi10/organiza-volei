/** Tudo o que o trabalho grava é confirmado junto, ou nada é. */
export interface Transacao {
  executar<T>(trabalho: () => Promise<T>): Promise<T>;
}

export const TRANSACAO = Symbol('Transacao');
