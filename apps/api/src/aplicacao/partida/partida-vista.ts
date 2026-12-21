import {
  ehAdmin,
  estaConfirmado,
  faltamParaOMinimo,
  type Partida,
  vagasRestantes,
} from '../../dominio/partida/partida.js';
import type { Posicao } from '../../dominio/partida/posicao.js';
import { type Situacao, situacaoDa } from '../../dominio/partida/situacao.js';
import type { Pessoas } from '../portas/pessoas.js';

/** A partida e o que uma certa pessoa pode ver dela. */
export interface PartidaVista {
  /** Só o que todos veem. O resto fica nos campos abaixo, conforme quem está vendo. */
  partida: Omit<Partida, 'organizadorId' | 'confirmados' | 'orientacoes'>;
  quantosConfirmados: number;
  vagasRestantes: number;
  faltamParaOMinimo: number;
  situacao: Situacao;
  souAdmin: boolean;
  souConfirmado: boolean;
  /** null sem login (RN-06). */
  organizador: string | null;
  /** null sem login (RN-06 e RN-111). */
  confirmados: { nome: string; posicoes: Posicao[] }[] | null;
  /** Só para confirmados e admins (D-92). */
  orientacoes: string | null;
}

/** Quem vê é null quando não há login. Os nomes de todas as partidas vêm numa busca só. */
export async function mostrarPartidas(
  partidas: readonly Partida[],
  quemVe: string | null,
  pessoas: Pessoas,
  agora: Date,
): Promise<PartidaVista[]> {
  const nomes = quemVe === null ? null : await pessoas.nomesDe(idsDe(partidas));
  return partidas.map((partida) => mostrar(partida, quemVe, nomes, agora));
}

function idsDe(partidas: readonly Partida[]): string[] {
  const ids = partidas.flatMap(({ organizadorId, confirmados }) => [
    organizadorId,
    ...confirmados.map(({ pessoaId }) => pessoaId),
  ]);
  return [...new Set(ids)];
}

function mostrar(
  completa: Partida,
  quemVe: string | null,
  nomes: ReadonlyMap<string, string> | null,
  agora: Date,
): PartidaVista {
  const { organizadorId, confirmados, orientacoes, ...partida } = completa;
  const souAdmin = quemVe !== null && ehAdmin(completa, quemVe);
  const souConfirmado = quemVe !== null && estaConfirmado(completa, quemVe);
  const nomeDe = (id: string) => nomes?.get(id) ?? '';

  return {
    partida,
    quantosConfirmados: confirmados.length,
    vagasRestantes: vagasRestantes(completa),
    faltamParaOMinimo: faltamParaOMinimo(completa),
    situacao: situacaoDa(completa, agora),
    souAdmin,
    souConfirmado,
    organizador: nomes && nomeDe(organizadorId),
    confirmados:
      nomes && confirmados.map(({ pessoaId, posicoes }) => ({ nome: nomeDe(pessoaId), posicoes })),
    orientacoes: souAdmin || souConfirmado ? orientacoes : null,
  };
}
