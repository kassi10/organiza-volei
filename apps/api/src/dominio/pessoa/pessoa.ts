export interface Pessoa {
  id: string;
  email: string;
  /** O identificador da conta Google, que não muda nem quando o e-mail muda. */
  googleSub: string | null;
  nome: string;
  /** Com o código do país: +5549999999999. */
  telefone: string;
  /** AAAA-MM-DD. Não pode ser editada (RN-105). */
  dataDeNascimento: string;
  /** Opcional (RN-120). */
  alturaCm: number | null;
  versaoDosTermos: string;
  termosAceitosEm: Date;
}
