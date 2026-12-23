import type { NotificacaoGuardada } from '../portas/sino.js';
import type { ComoSaiu } from './tipos-de-aviso.js';
import { contar, jogoEHora } from './textos-da-partida.js';

export interface TextoDaNotificacao {
  titulo: string;
  jogo: string;
  /** O caminho no site. */
  rota: string;
}

const SAIDA: Record<ComoSaiu, string> = {
  desistiu: 'desistiu',
  removido: 'não está mais na partida',
  recusou: 'recusou o convite',
  venceu: 'não respondeu ao convite a tempo',
};

/** Diz o nome das pessoas, porque quem lê já entrou no app. */
export function textoDaNotificacao(notificacao: NotificacaoGuardada): TextoDaNotificacao {
  const { tipo, codigo, partida } = notificacao;
  return {
    titulo: tituloDa(notificacao),
    jogo: jogoEHora(partida),
    rota: tipo === 'pediu' ? `/p/${codigo}/pedidos` : `/p/${codigo}`,
  };
}

function tituloDa({ tipo, nome, dados }: NotificacaoGuardada): string {
  const quem = nome ?? 'Alguém';
  switch (tipo) {
    case 'pediu':
      return `${quem} pediu para participar`;
    case 'aceitou':
      return `${quem} aceitou o convite`;
    case 'vaga-aberta':
      return `${quem} ${SAIDA[dados.como!]}`;
    case 'nova-organizacao':
      return 'Agora você organiza este jogo';
    case 'convidado':
      return dados.oferta ? 'Abriu uma vaga para você' : 'Você recebeu um convite para jogar';
    case 'confirmado':
      return 'Sua vaga está confirmada';
    case 'espera':
      return 'Você está na lista de espera';
    case 'recusado':
      return 'Seu pedido não foi aceito';
    case 'partida-confirmada':
      return 'Jogo confirmado';
    case 'removido':
      return 'Você não está mais na partida';
    case 'saiu-das-outras':
      return `Você saiu de ${contar(dados.saiuDeQuantas!, 'partida', 'partidas')} no mesmo horário`;
  }
}
