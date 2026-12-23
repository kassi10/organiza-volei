import { ErroDeRegra } from '../comum/erro-de-regra.js';
import { ehAdmin, type Partida } from '../partida/partida.js';
import { exigirQueNaoComecou, type Participacao } from './participacao.js';
import { exigirAdmin } from './responder.js';

/** Até o prazo, sem registro. Depois dele, fica como desistência tardia (RN-47). */
export function desistir(partida: Partida, atual: Participacao | null, agora: Date): Participacao {
  if (atual?.situacao === 'desistiu' || atual?.situacao === 'desistiu-tarde') {
    return atual;
  }
  exigirQueNaoComecou(partida, agora);
  if (atual?.situacao !== 'confirmado') {
    throw new ErroDeRegra('NAO_PARTICIPA');
  }
  return {
    ...atual,
    situacao: agora <= partida.prazoParaDesistir ? 'desistiu' : 'desistiu-tarde',
  };
}

/**
 * Quem fica com a organização se o organizador desistir: o co-organizador mais antigo ou, sem ele,
 * o confirmado que entrou primeiro, pela hora do pedido ou do convite (RN-81).
 */
export function quemAssume(
  { organizadorId, coOrganizadores }: Partida,
  confirmadas: readonly Participacao[],
): string | null {
  if (coOrganizadores.length > 0) {
    return coOrganizadores[0].pessoaId;
  }
  const [primeira] = confirmadas
    .filter(({ pessoaId }) => pessoaId !== organizadorId)
    .toSorted((a, b) => entrouEm(a) - entrouEm(b) || (a.pessoaId < b.pessoaId ? -1 : 1));
  return primeira?.pessoaId ?? null;
}

function entrouEm({ pedidoEm, convidadoEm, desde }: Participacao): number {
  return (pedidoEm ?? convidadoEm ?? desde)?.getTime() ?? 0;
}

/** Só o organizador remove outro admin, e ninguém o remove. Para sair, a pessoa desiste (RN-22). */
export function podeRemover(partida: Partida, pessoaId: string, quem: string): boolean {
  if (pessoaId === quem || pessoaId === partida.organizadorId) {
    return false;
  }
  return quem === partida.organizadorId || (ehAdmin(partida, quem) && !ehAdmin(partida, pessoaId));
}

/** Tira um confirmado ou alguém da lista de espera, e não tem volta (RN-68 e RN-84). */
export function remover(
  partida: Partida,
  atual: Participacao | null,
  quem: string,
  agora: Date,
): Participacao {
  exigirAdmin(partida, quem);
  if (atual?.situacao === 'removido') {
    return atual;
  }
  exigirQueNaoComecou(partida, agora);
  if (atual?.situacao !== 'confirmado' && atual?.situacao !== 'espera') {
    throw new ErroDeRegra('NAO_ESTA_MAIS_NA_PARTIDA');
  }
  if (!podeRemover(partida, atual.pessoaId, quem)) {
    throw new ErroDeRegra('NAO_PODE_REMOVER');
  }
  return { ...atual, situacao: 'removido' };
}
