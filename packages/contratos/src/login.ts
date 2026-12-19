import type { PessoaLogada } from './conta';

/**
 * Quem já tem conta entra. Quem não tem recebe um token que prova o e-mail por 30 minutos. Ele
 * termina o cadastro ou, se a conta já foi criada com ele, entra nela.
 */
export type RespostaDeLogin =
  | { situacao: 'dentro'; token: string; pessoa: PessoaLogada }
  | { situacao: 'cadastro'; tokenDeCadastro: string; nomeSugerido: string | null };
