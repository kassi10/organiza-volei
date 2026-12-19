/** A conta de quem está logado, como só a própria pessoa vê. */
export interface PessoaLogada {
  id: string;
  nome: string;
  email: string;
  /** Com o código do país: +5549999999999. */
  telefone: string;
  /** AAAA-MM-DD. */
  dataDeNascimento: string;
  alturaCm: number | null;
  root: boolean;
}

/** Quando uma regra impede a ação. A mensagem pode ir direto para a tela. */
export interface ErroDaApi {
  codigo: string;
  mensagem: string;
}
