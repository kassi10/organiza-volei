import type { PessoaLogada } from './conta';

/** Quem já tem conta entra. Quem não tem recebe um token, que só serve para terminar o cadastro. */
export type RespostaDeLogin =
  | { situacao: 'dentro'; token: string; pessoa: PessoaLogada }
  | { situacao: 'cadastro'; tokenDeCadastro: string; nomeSugerido: string | null };
