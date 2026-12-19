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

/** Como a pessoa digitou. A altura é opcional: vazia, a conta fica sem altura (RN-120). */
export interface PedidoDeCadastro {
  tokenDeCadastro: string;
  nome: string;
  telefone: string;
  /** AAAA-MM-DD. */
  dataDeNascimento: string;
  altura: string;
  versaoDosTermos: string;
}

/** Só o que pode mudar (RN-105). A altura vazia apaga a que estava guardada. */
export interface EdicaoDoPerfil {
  nome: string;
  telefone: string;
  altura: string;
}

/** Quando uma regra impede a ação. A mensagem pode ir direto para a tela. */
export interface ErroDaApi {
  codigo: string;
  mensagem: string;
}
