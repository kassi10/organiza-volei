/** Quem já provou que o e-mail é seu, mas ainda não tem conta. */
export interface DadosDoCadastro {
  email: string;
  googleSub: string | null;
  nomeSugerido: string | null;
}

export interface Segredos {
  novoId(): string;
  /** O fim do link de uma partida. Quem não recebeu o link não consegue adivinhar (RN-12). */
  codigoDoLink(): string;
  novoToken(): string;
  hashDoToken(token: string): string;
  /** De '000000' a '999999'. */
  novoCodigo(): string;
  hashDoCodigo(email: string, codigo: string): string;
  hashDoIp(ip: string): string;
  /** Compara sem que a demora revele o quanto os textos se parecem. */
  iguais(a: string, b: string): boolean;
  assinarCadastro(dados: DadosDoCadastro, expiraEm: Date): string;
  /** Devolve null se o token foi alterado ou venceu. */
  abrirCadastro(token: string, agora: Date): DadosDoCadastro | null;
}

export const SEGREDOS = Symbol('Segredos');
