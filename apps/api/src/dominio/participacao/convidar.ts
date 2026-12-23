import { ErroDeRegra } from '../comum/erro-de-regra.js';
import { type Partida, vagasParaNovos, vagasRestantes } from '../partida/partida.js';
import { lerPosicoes, type Posicao } from '../partida/posicao.js';
import {
  exigirQueNaoComecou,
  type Participacao,
  type SituacaoDaParticipacao,
} from './participacao.js';
import { exigirAdmin } from './responder.js';

const CONVITES_POR_PESSOA = 3; // RN-123
const DUAS_HORAS_MS = 2 * 60 * 60_000;
const NA_PARTIDA: readonly SituacaoDaParticipacao[] = ['pendente', 'espera', 'confirmado'];

/**
 * Chama os fixos (RN-24 a RN-26). Ou há vaga para todos, ou ninguém é convidado. Devolve só os
 * convites novos: quem já foi convidado continua com o primeiro. naFila é quanta gente está na lista
 * de espera, que tem a vez nas vagas livres (D-122).
 */
export function convidar(
  partida: Partida,
  atuais: ReadonlyMap<string, Participacao>,
  pessoaIds: readonly string[],
  quem: string,
  agora: Date,
  naFila = 0,
): Participacao[] {
  exigirAdmin(partida, quem);
  exigirQueNaoComecou(partida, agora);
  const situacaoDe = (pessoaId: string) => atuais.get(pessoaId)?.situacao;
  const novas = [...new Set(pessoaIds)].filter((id) => situacaoDe(id) !== 'convidado');
  if (novas.some((id) => NA_PARTIDA.includes(situacaoDe(id)!))) {
    throw new ErroDeRegra('JA_ESTA_NA_PARTIDA'); // D-108
  }
  if (novas.length > vagasRestantes(partida)) {
    throw new ErroDeRegra('SEM_VAGA');
  }
  if (novas.length > vagasParaNovos(partida, naFila)) {
    throw new ErroDeRegra('VAGAS_DA_FILA');
  }
  const convitesDe = (pessoaId: string) => atuais.get(pessoaId)?.convites ?? 0;
  if (novas.some((id) => convitesDe(id) >= CONVITES_POR_PESSOA)) {
    throw new ErroDeRegra('MUITOS_CONVITES');
  }
  return novas.map((pessoaId) => ({
    partidaId: partida.id,
    pessoaId,
    situacao: 'convidado',
    posicoes: [],
    mensagem: null,
    pedidoEm: null,
    respondidoPor: null,
    respondidoEm: null,
    motivo: null,
    desde: null,
    convidadoPor: quem,
    convidadoEm: agora,
    convites: convitesDe(pessoaId) + 1,
  }));
}

/**
 * Oferece a vaga ao primeiro da lista de espera. Quem oferece diz quem viu na tela: assim, dois
 * toques não chamam duas pessoas. A oferta é um convite que guarda a hora do pedido (D-122).
 */
export function oferecerVaga(
  partida: Partida,
  atual: Participacao | null,
  fila: readonly Participacao[],
  quem: string,
  agora: Date,
): Participacao {
  exigirAdmin(partida, quem);
  exigirQueNaoComecou(partida, agora);
  if (atual?.situacao === 'convidado') {
    return atual;
  }
  if (!atual || fila[0]?.pessoaId !== atual.pessoaId) {
    throw new ErroDeRegra('FILA_MUDOU');
  }
  if (vagasRestantes(partida) === 0) {
    throw new ErroDeRegra('SEM_VAGA');
  }
  return { ...atual, situacao: 'convidado', convidadoPor: quem, convidadoEm: agora };
}

/** O convite de quem veio da lista de espera. O do fixo não tem pedido. */
export function ehOferta({ situacao, pedidoEm }: Participacao): boolean {
  return situacao === 'convidado' && pedidoEm !== null;
}

/** Até quando o convite segura a vaga (RN-27 e D-107). */
export function limiteDoConvite(
  { prazoParaFechar, inicio }: Pick<Partida, 'prazoParaFechar' | 'inicio'>,
  convidadoEm: Date,
): Date {
  const duasHorasAntes = new Date(inicio.getTime() - DUAS_HORAS_MS);
  return [prazoParaFechar, duasHorasAntes].find((limite) => convidadoEm < limite) ?? inicio;
}

/** O convite ainda segura a vaga? Vale também no minuto entre o prazo e o relógio rodar. */
export function conviteVale(
  partida: Pick<Partida, 'prazoParaFechar' | 'inicio'>,
  atual: Participacao | null,
  agora: Date,
): boolean {
  return atual?.situacao === 'convidado' && agora < limiteDoConvite(partida, atual.convidadoEm!);
}

/** O fixo não passa por aprovação (RN-26). A posição é pedida aqui (RN-109). */
export function confirmarPresenca(
  partida: Partida,
  atual: Participacao | null,
  posicoes: readonly Posicao[],
  agora: Date,
): Participacao {
  if (atual?.situacao === 'confirmado') {
    return atual;
  }
  const convite = exigirConvite(partida, atual, agora);
  return {
    ...convite,
    situacao: 'confirmado',
    posicoes: lerPosicoes(partida, posicoes),
    desde: agora,
  };
}

/** "Não vou". Não é desistência, e a pessoa ainda pode pedir (RN-27 e RN-65). */
export function recusarConvite(
  partida: Partida,
  atual: Participacao | null,
  agora: Date,
): Participacao {
  if (atual?.situacao === 'convite-recusado') {
    return atual;
  }
  return { ...exigirConvite(partida, atual, agora), situacao: 'convite-recusado' };
}

/** O admin se enganou de pessoa, por exemplo (RN-83). Quem veio da fila volta para o lugar dela. */
export function cancelarConvite(
  partida: Partida,
  atual: Participacao,
  quem: string,
  agora: Date,
): Participacao {
  exigirAdmin(partida, quem);
  exigirQueNaoComecou(partida, agora);
  if (atual.situacao === 'confirmado') {
    throw new ErroDeRegra('JA_CONFIRMOU');
  }
  if (ehOferta(atual)) {
    return { ...atual, situacao: 'espera', convidadoPor: null, convidadoEm: null };
  }
  return atual.situacao === 'convidado' ? { ...atual, situacao: 'convite-cancelado' } : atual;
}

/** Ninguém respondeu até o limite: a vaga volta a ficar livre (RN-27). */
export function vencerConvite(partida: Partida, atual: Participacao, agora: Date): Participacao {
  return atual.situacao === 'convidado' && !conviteVale(partida, atual, agora)
    ? { ...atual, situacao: 'convite-expirado' }
    : atual;
}

function exigirConvite(partida: Partida, atual: Participacao | null, agora: Date): Participacao {
  exigirQueNaoComecou(partida, agora);
  if (!atual || !conviteVale(partida, atual, agora)) {
    throw new ErroDeRegra('CONVITE_NAO_VALE');
  }
  return atual;
}
