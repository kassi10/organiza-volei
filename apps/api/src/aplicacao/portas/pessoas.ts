import type { Pessoa } from '../../dominio/pessoa/pessoa.js';

export type EdicaoDePessoa = Pick<Pessoa, 'nome' | 'telefone' | 'alturaCm'>;

export interface Pessoas {
  porId(id: string): Promise<Pessoa | null>;
  porEmail(email: string): Promise<Pessoa | null>;
  porGoogleSub(sub: string): Promise<Pessoa | null>;
  /** Devolve null quando o e-mail ou a conta Google já são de alguém. */
  criar(nova: Omit<Pessoa, 'id'>): Promise<Pessoa | null>;
  ligarGoogle(id: string, sub: string): Promise<void>;
  editar(id: string, dados: EdicaoDePessoa): Promise<Pessoa>;
}

export const PESSOAS = Symbol('Pessoas');
