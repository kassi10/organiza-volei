/**
 * O que o navegador dá quando a pessoa permite notificações naquele aparelho. Quem tem estes dados
 * pode avisar o aparelho, e por isso eles não voltam em nenhuma rota.
 */
export interface Inscricao {
  endereco: string;
  p256dh: string;
  auth: string;
}

export interface InscricaoGuardada extends Inscricao {
  id: string;
  pessoaId: string;
}

export interface Inscricoes {
  /** O endereço é único: o mesmo aparelho com outra pessoa troca de dono. */
  guardar(pessoaId: string, inscricao: Inscricao, agora: Date): Promise<void>;
  manterAsMaisNovas(pessoaId: string, quantas: number): Promise<void>;
  porId(id: string): Promise<InscricaoGuardada | null>;
  idsDaPessoa(pessoaId: string): Promise<string[]>;
  apagar(id: string): Promise<void>;
  apagarDaPessoa(pessoaId: string, endereco: string): Promise<void>;
}

export const INSCRICOES = Symbol('Inscricoes');
