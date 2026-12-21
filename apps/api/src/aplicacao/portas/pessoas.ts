import type { Pessoa } from '../../dominio/pessoa/pessoa.js';

export type EdicaoDePessoa = Pick<Pessoa, 'nome' | 'telefone' | 'alturaCm'>;

export type Contato = Pick<Pessoa, 'nome' | 'telefone'>;

export interface Pessoas {
  porId(id: string): Promise<Pessoa | null>;
  porEmail(email: string): Promise<Pessoa | null>;
  porGoogleSub(sub: string): Promise<Pessoa | null>;
  nomesDe(ids: readonly string[]): Promise<Map<string, string>>;
  /** O nome de quem tem este telefone, no formato do cadastro. Pode ser mais de uma pessoa. */
  porTelefone(telefone: string): Promise<Map<string, string>>;
  /** Só para os admins das partidas em que a pessoa está ou pediu para entrar (RN-04). */
  contatosDe(ids: readonly string[]): Promise<Map<string, Contato>>;
  /** Até o fim da transação, as ações desta pessoa acontecem uma de cada vez. */
  travar(id: string): Promise<void>;
  /** Devolve null quando o e-mail ou a conta Google já são de alguém. */
  criar(nova: Omit<Pessoa, 'id'>): Promise<Pessoa | null>;
  ligarGoogle(id: string, sub: string): Promise<void>;
  editar(id: string, dados: EdicaoDePessoa): Promise<Pessoa>;
}

export const PESSOAS = Symbol('Pessoas');
