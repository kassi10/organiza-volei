/** Quantas vezes cada pessoa procurou alguém pelo telefone (D-106). */
export interface LimiteDeBuscas {
  /** Conta mais uma, e diz se ainda cabe no limite. */
  contar(pessoaId: string, agora: Date): boolean;
}
