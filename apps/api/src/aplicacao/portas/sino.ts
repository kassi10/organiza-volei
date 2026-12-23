import type { Partida } from '../../dominio/partida/partida.js';
import type { ComoSaiu, TipoDeAviso } from '../avisos/tipos-de-aviso.js';

/** Os pedidos entram um a um, e não juntos como no e-mail. */
export type TipoDeNotificacao = Exclude<TipoDeAviso, 'pedidos'> | 'pediu' | 'aceitou';

export interface DadosDaNotificacao {
  /** De quantas partidas a pessoa saiu (RN-37). */
  saiuDeQuantas?: number;
  como?: ComoSaiu;
  /** O convite é a oferta de uma vaga a quem esperava (RN-132). */
  oferta?: boolean;
}

export interface NovaNotificacao {
  pessoaId: string;
  tipo: TipoDeNotificacao;
  /** O código da partida. */
  codigo: string;
  /** De quem a notificação fala. */
  quem: string | null;
  dados: DadosDaNotificacao;
}

export interface NotificacaoGuardada extends Omit<NovaNotificacao, 'pessoaId' | 'quem'> {
  id: string;
  partida: Pick<Partida, 'modalidade' | 'inicio'>;
  /** null se ninguém é citado, ou se a pessoa excluiu a conta. */
  nome: string | null;
  criadaEm: Date;
  lida: boolean;
}

/** O que cada pessoa vê no sino do cabeçalho (RN-133). */
export interface Sino {
  guardar(novas: readonly NovaNotificacao[], agora: Date): Promise<void>;
  /** Da mais nova para a mais antiga. */
  ultimasDe(pessoaId: string, quantas: number): Promise<NotificacaoGuardada[]>;
  quantasNovas(pessoaId: string): Promise<number>;
  /** Só as criadas até o instante: uma que chegou depois continua nova. */
  marcarLidas(pessoaId: string, ate: Date, agora: Date): Promise<void>;
  apagarConvite(pessoaId: string, codigo: string): Promise<void>;
  apagarAntesDe(instante: Date): Promise<void>;
}

export const SINO = Symbol('Sino');
