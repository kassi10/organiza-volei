export interface Sessao {
  id: string;
  pessoaId: string;
  usadaEm: Date;
  expiraEm: Date;
}

/** Do token, só o hash é guardado: quem lê o banco não consegue entrar na conta de ninguém. */
export type NovaSessao = Omit<Sessao, 'id'> & { hash: string };

export interface Sessoes {
  criar(nova: NovaSessao): Promise<void>;
  porHash(hash: string): Promise<Sessao | null>;
  renovar(id: string, usadaEm: Date, expiraEm: Date): Promise<void>;
  apagarPorHash(hash: string): Promise<void>;
  apagarVencidas(pessoaId: string, agora: Date): Promise<void>;
}

export const SESSOES = Symbol('Sessoes');
