import { ErroDeRegra } from '../comum/erro-de-regra.js';
import { type CoOrganizador, ehAdmin, fimDa, type Partida } from './partida.js';

const MAXIMO = 5; // D-111

/** Só o organizador escolhe quem ajuda (RN-22). Devolve a lista nova, ou a mesma se nada mudou. */
export function adicionarCoOrganizador(
  partida: Partida,
  pessoaId: string,
  quem: string,
  agora: Date,
): CoOrganizador[] {
  exigirOrganizador(partida, quem);
  exigirQueNaoTerminou(partida, agora);
  const { coOrganizadores } = partida;
  if (ehAdmin(partida, pessoaId)) {
    return coOrganizadores;
  }
  if (coOrganizadores.length >= MAXIMO) {
    throw new ErroDeRegra('MUITOS_CO_ORGANIZADORES');
  }
  return [...coOrganizadores, { pessoaId, desde: agora }];
}

/** Quem sai da organização continua com a vaga, se joga. O co-organizador sai sozinho (D-109). */
export function tirarCoOrganizador(
  partida: Partida,
  pessoaId: string,
  quem: string,
  agora: Date,
): CoOrganizador[] {
  const { coOrganizadores } = partida;
  const ehCoOrganizador = coOrganizadores.some((uma) => uma.pessoaId === pessoaId);
  if (quem !== pessoaId || !ehCoOrganizador) {
    exigirOrganizador(partida, quem);
  }
  exigirQueNaoTerminou(partida, agora);
  return ehCoOrganizador
    ? coOrganizadores.filter((uma) => uma.pessoaId !== pessoaId)
    : coOrganizadores;
}

function exigirOrganizador({ organizadorId }: Partida, quem: string): void {
  if (quem !== organizadorId) {
    throw new ErroDeRegra('SO_O_ORGANIZADOR');
  }
}

function exigirQueNaoTerminou(partida: Partida, agora: Date): void {
  if (fimDa(partida) <= agora) {
    throw new ErroDeRegra('PARTIDA_ENCERRADA');
  }
}
