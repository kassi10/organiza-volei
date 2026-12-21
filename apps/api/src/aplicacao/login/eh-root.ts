import type { Pessoa } from '../../dominio/pessoa/pessoa.js';

/**
 * O root é reconhecido pelo e-mail confirmado no login, que fica na configuração do servidor e
 * nunca no banco (D-87 e RN-119).
 */
export function ehRoot(pessoa: Pessoa, emailsRoot: readonly string[]): boolean {
  return emailsRoot.includes(pessoa.email);
}
