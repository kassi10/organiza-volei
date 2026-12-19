import type { Categoria, FaixaDeNivel, OpcoesDoJogo } from './opcoes.js';
import type { Posicao } from './posicao.js';

export interface Local {
  quadra: string;
  endereco: string | null;
}

export interface Confirmado {
  pessoaId: string;
  /** Vazio quando a partida não pede posição (RN-109). */
  posicoes: Posicao[];
  desde: Date;
}

export interface Partida extends OpcoesDoJogo {
  id: string;
  /** O que identifica a partida no link, que é um só (RN-14). */
  codigo: string;
  organizadorId: string;
  cidade: 'Chapecó';
  categoria: Categoria;
  nivel: FaixaDeNivel;
  outrasRegras: string | null;
  inicio: Date;
  duracaoMin: number;
  /** null enquanto está a definir (RN-57). */
  local: Local | null;
  vagas: number;
  minimo: number;
  prazoParaFechar: Date;
  prazoParaDesistir: Date;
  precoCentavos: number | null;
  orientacoes: string | null;
  /** A privada só chega em quem recebe o link (RN-12). */
  publica: boolean;
  criadaEm: Date;
  /** Na ordem em que confirmaram. */
  confirmados: Confirmado[];
}

/** RN-56 */
export function vagasRestantes({ vagas, confirmados }: Partida): number {
  return Math.max(vagas - confirmados.length, 0);
}

/** RN-56 */
export function faltamParaOMinimo({ minimo, confirmados }: Partida): number {
  return Math.max(minimo - confirmados.length, 0);
}

export function ehAdmin(partida: Partida, pessoaId: string): boolean {
  return partida.organizadorId === pessoaId;
}

export function estaConfirmado({ confirmados }: Partida, pessoaId: string): boolean {
  return confirmados.some((confirmado) => confirmado.pessoaId === pessoaId);
}

export function fimDa({ inicio, duracaoMin }: Partida): Date {
  return new Date(inicio.getTime() + duracaoMin * 60_000);
}
