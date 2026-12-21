import {
  ehAdmin,
  estaConfirmado,
  faltamParaOMinimo,
  type Partida,
  vagasRestantes,
} from '../../dominio/partida/partida.js';
import type { Participacao } from '../../dominio/participacao/participacao.js';
import { esperaResposta } from '../../dominio/participacao/responder.js';
import type { Posicao } from '../../dominio/partida/posicao.js';
import { type Situacao, situacaoDa } from '../../dominio/partida/situacao.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Pessoas } from '../portas/pessoas.js';

/** O lugar de quem está vendo. */
export interface MeuLugar {
  situacao: 'pendente' | 'confirmado' | 'espera' | 'recusado';
  posicoes: Posicao[];
  pedidoEm: Date | null;
  /** 1 é o primeiro da fila. null para quem não está na lista de espera (RN-72). */
  lugarNaEspera: number | null;
}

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
  /** null sem login, ou para quem não está na partida. */
  minha: MeuLugar | null;
  /** Quantos esperam resposta. null para quem não é admin. */
  pedidosPendentes: number | null;
}

interface Fontes {
  pessoas: Pessoas;
  participacoes: Participacoes;
}

/** Quem está vendo e o que foi buscado para essa pessoa, de todas as partidas de uma vez. */
interface QuemVe {
  id: string;
  nomes: ReadonlyMap<string, string>;
  minhas: ReadonlyMap<string, Participacao>;
  /** Pedidos e lista de espera, na ordem do pedido. */
  fila: readonly Participacao[];
}

/** Quem vê é null quando não há login: aí nada além do que todos veem é buscado. */
export async function mostrarPartidas(
  partidas: readonly Partida[],
  quemVe: string | null,
  fontes: Fontes,
  agora: Date,
): Promise<PartidaVista[]> {
  const pessoa = quemVe === null ? null : await buscarPara(quemVe, partidas, fontes);
  return partidas.map((partida) => mostrar(partida, pessoa, agora));
}

async function buscarPara(
  id: string,
  partidas: readonly Partida[],
  { pessoas, participacoes }: Fontes,
): Promise<QuemVe> {
  const [nomes, minhas] = await Promise.all([
    pessoas.nomesDe(idsDe(partidas)),
    participacoes.daPessoa(
      id,
      partidas.map((partida) => partida.id),
    ),
  ]);
  const comFila = partidas.filter(
    (partida) => ehAdmin(partida, id) || minhas.get(partida.id)?.situacao === 'espera',
  );
  const fila = await participacoes.nasPartidas(
    comFila.map((partida) => partida.id),
    ['pendente', 'espera'],
  );
  return { id, nomes, minhas, fila };
}

function idsDe(partidas: readonly Partida[]): string[] {
  const ids = partidas.flatMap(({ organizadorId, confirmados }) => [
    organizadorId,
    ...confirmados.map(({ pessoaId }) => pessoaId),
  ]);
  return [...new Set(ids)];
}

function mostrar(completa: Partida, quemVe: QuemVe | null, agora: Date): PartidaVista {
  const { organizadorId, confirmados, orientacoes, ...partida } = completa;
  const souAdmin = quemVe !== null && ehAdmin(completa, quemVe.id);
  const souConfirmado = quemVe !== null && estaConfirmado(completa, quemVe.id);
  const nomeDe = (id: string) => quemVe?.nomes.get(id) ?? '';
  const fila = quemVe?.fila.filter(({ partidaId }) => partidaId === completa.id) ?? [];

  return {
    partida,
    quantosConfirmados: confirmados.length,
    vagasRestantes: vagasRestantes(completa),
    faltamParaOMinimo: faltamParaOMinimo(completa),
    situacao: situacaoDa(completa, agora),
    souAdmin,
    souConfirmado,
    organizador: quemVe && nomeDe(organizadorId),
    confirmados:
      quemVe && confirmados.map(({ pessoaId, posicoes }) => ({ nome: nomeDe(pessoaId), posicoes })),
    orientacoes: souAdmin || souConfirmado ? orientacoes : null,
    minha: meuLugar(completa, quemVe?.minhas.get(completa.id), fila, agora),
    pedidosPendentes: souAdmin
      ? fila.filter((pedido) => esperaResposta(pedido, completa, agora)).length
      : null,
  };
}

/** Quem cancelou não está na partida. Com o jogo começado, ninguém mais espera nada (RN-31). */
function meuLugar(
  partida: Partida,
  minha: Participacao | undefined,
  fila: readonly Participacao[],
  agora: Date,
): MeuLugar | null {
  if (!minha || minha.situacao === 'cancelado') {
    return null;
  }
  const { situacao, posicoes, pedidoEm, pessoaId } = minha;
  const espera = situacao === 'pendente' || situacao === 'espera';
  if (espera && agora >= partida.inicio) {
    return null;
  }
  const naEspera = fila.filter((uma) => uma.situacao === 'espera');
  const lugar = naEspera.findIndex((uma) => uma.pessoaId === pessoaId) + 1;
  return { situacao, posicoes, pedidoEm, lugarNaEspera: situacao === 'espera' ? lugar : null };
}
