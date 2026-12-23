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

/** O fixo que ainda não respondeu. Já ocupa uma vaga (RN-25). */
export interface Convidado {
  pessoaId: string;
  convidadoEm: Date;
}

export interface CoOrganizador {
  pessoaId: string;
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
  /** Na ordem em que foram convidados. */
  convidados: Convidado[];
  /** Na ordem em que entraram na organização. */
  coOrganizadores: CoOrganizador[];
}

/** O convite também ocupa a vaga (RN-25 e RN-56). */
export function vagasRestantes({ vagas, confirmados, convidados }: Partida): number {
  return Math.max(vagas - confirmados.length - convidados.length, 0);
}

/** As vagas livres são primeiro de quem está na lista de espera (D-122). */
export function vagasParaNovos(partida: Partida, naFila: number): number {
  return Math.max(vagasRestantes(partida) - naFila, 0);
}

/** Só conta quem confirmou (RN-56). */
export function faltamParaOMinimo({ minimo, confirmados }: Partida): number {
  return Math.max(minimo - confirmados.length, 0);
}

/** Quem criou vem primeiro (RN-21). */
export function adminsDa({ organizadorId, coOrganizadores }: Partida): string[] {
  return [organizadorId, ...coOrganizadores.map(({ pessoaId }) => pessoaId)];
}

export function ehAdmin(partida: Partida, pessoaId: string): boolean {
  return adminsDa(partida).includes(pessoaId);
}

export function estaConfirmado({ confirmados }: Partida, pessoaId: string): boolean {
  return confirmados.some((confirmado) => confirmado.pessoaId === pessoaId);
}

/** Até o admin poder dizer o que houve, conta o jogo que terminou com o mínimo (D-101). */
export function foiCumprida(partida: Partida, agora: Date): boolean {
  return fimDa(partida) <= agora && faltamParaOMinimo(partida) === 0;
}

export function fimDa({ inicio, duracaoMin }: Pick<Partida, 'inicio' | 'duracaoMin'>): Date {
  return new Date(inicio.getTime() + duracaoMin * 60_000);
}
