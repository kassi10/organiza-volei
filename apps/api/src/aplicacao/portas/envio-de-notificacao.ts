import type { Inscricao } from './inscricoes.js';

export interface Notificacao {
  titulo: string;
  texto: string;
  /** A página do site que o toque abre, como '/p/codigo'. */
  rota: string;
  /** Uma notificação nova com a mesma etiqueta substitui a anterior na tela. */
  etiqueta: string;
  /** Por quanto tempo o serviço do navegador tenta entregar a um aparelho desligado. */
  validaPorSegundos: number;
}

export interface EnvioDeNotificacao {
  /** 'sumiu' é o aparelho que desinstalou o site ou tirou a permissão. Outra falha lança erro. */
  enviar(inscricao: Inscricao, notificacao: Notificacao): Promise<'entregue' | 'sumiu'>;
}

export const ENVIO_DE_NOTIFICACAO = Symbol('EnvioDeNotificacao');
