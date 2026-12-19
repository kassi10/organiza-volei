export interface ContaGoogle {
  /** O identificador da conta, que não muda nem quando o e-mail muda. */
  sub: string;
  email: string;
  nome: string | null;
  /** O Google garante que o dono da conta é o dono do endereço hoje (D-88). */
  emailGarantido: boolean;
}

export interface LoginGoogle {
  /** Devolve null se a credencial não veio do Google, não é para o Voleka ou venceu. */
  conferir(credencial: string): Promise<ContaGoogle | null>;
}

export const LOGIN_GOOGLE = Symbol('LoginGoogle');
