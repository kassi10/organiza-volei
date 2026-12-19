export interface CodigoDeLogin {
  id: string;
  email: string;
  hash: string;
  tentativas: number;
  expiraEm: Date;
  usadoEm: Date | null;
}

export interface NovoCodigo {
  email: string;
  hash: string;
  hashDoIp: string;
  criadoEm: Date;
  expiraEm: Date;
}

export interface FiltroDeCodigos {
  /** Só os criados depois deste instante. */
  desde: Date;
  email?: string;
  hashDoIp?: string;
}

/** Os códigos de login pedidos. Todos os métodos esperam estar dentro de uma transação. */
export interface Codigos {
  /** Faz os pedidos acontecerem um de cada vez, até o fim da transação. */
  travarPedidos(): Promise<void>;
  contar(filtro: FiltroDeCodigos): Promise<number>;
  guardar(novo: NovoCodigo): Promise<string>;
  /** Trava o código até o fim da transação. */
  ultimoDoEmail(email: string): Promise<CodigoDeLogin | null>;
  somarTentativa(id: string): Promise<void>;
  marcarUsado(id: string, agora: Date): Promise<void>;
  apagar(id: string): Promise<void>;
  /** Limpa o e-mail e os hashes. As datas ficam, para medir quem pede e não entra (D-36). */
  esquecer(id: string): Promise<void>;
}

export const CODIGOS = Symbol('Codigos');
