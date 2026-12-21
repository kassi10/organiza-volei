import {
  ehAdmin,
  estaConfirmado,
  faltamParaOMinimo,
  type Partida,
  vagasRestantes,
} from '../../dominio/partida/partida.js';
import { conviteVale, limiteDoConvite } from '../../dominio/participacao/convidar.js';
import { type LugarEmPartida, noHorario } from '../../dominio/participacao/outras.js';
import type { Participacao } from '../../dominio/participacao/participacao.js';
import { esperaResposta } from '../../dominio/participacao/responder.js';
import type { Posicao } from '../../dominio/partida/posicao.js';
import { type Situacao, situacaoDa } from '../../dominio/partida/situacao.js';
import type { Participacoes } from '../portas/participacoes.js';
import type { Pessoas } from '../portas/pessoas.js';

/** O lugar de quem está vendo. */
export interface MeuLugar {
  situacao: 'pendente' | 'confirmado' | 'espera' | 'recusado' | 'convidado';
  posicoes: Posicao[];
  pedidoEm: Date | null;
  /** 1 é o primeiro da fila. null para quem não está na lista de espera (RN-72). */
  lugarNaEspera: number | null;
  /** O nome do admin que chamou. null para quem não tem convite esperando resposta. */
  convidadoPor: string | null;
  /** Até quando dá para confirmar (RN-27). null sem convite. */
  conviteAte: Date | null;
}

/** Quem o admin pode tirar do convite ou da organização. */
export interface PessoaNaPartida {
  pessoaId: string;
  nome: string;
  /** É quem está vendo. */
  eu: boolean;
}

/** A partida e o que uma certa pessoa pode ver dela. */
export interface PartidaVista {
  /** Só o que todos veem. O resto fica nos campos abaixo, conforme quem está vendo. */
  partida: Omit<
    Partida,
    'organizadorId' | 'confirmados' | 'orientacoes' | 'convidados' | 'coOrganizadores'
  >;
  quantosConfirmados: number;
  vagasRestantes: number;
  faltamParaOMinimo: number;
  situacao: Situacao;
  souAdmin: boolean;
  /** Quem criou. Só ele muda quem organiza (RN-22). */
  souOrganizador: boolean;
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
  /** Os fixos que ainda não responderam. null para quem não é admin. */
  convidados: PessoaNaPartida[] | null;
  /** null para quem não é admin. */
  coOrganizadores: PessoaNaPartida[] | null;
  /** Onde quem está vendo já joga nesse horário, e por isso não pode entrar nesta (RN-35). */
  outroJogo: LugarEmPartida | null;
  /** De onde o convidado sai se confirmar (RN-37). */
  vaiSairDe: LugarEmPartida[];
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
  /** Onde ela está, em todas as partidas que não terminaram. */
  lugares: readonly LugarEmPartida[];
}

/** Quem vê é null quando não há login: aí nada além do que todos veem é buscado. */
export async function mostrarPartidas(
  partidas: readonly Partida[],
  quemVe: string | null,
  fontes: Fontes,
  agora: Date,
): Promise<PartidaVista[]> {
  const pessoa = quemVe === null ? null : await buscarPara(quemVe, partidas, fontes, agora);
  return partidas.map((partida) => mostrar(partida, pessoa, agora));
}

async function buscarPara(
  id: string,
  partidas: readonly Partida[],
  { pessoas, participacoes }: Fontes,
  agora: Date,
): Promise<QuemVe> {
  const minhas = await participacoes.daPessoa(
    id,
    partidas.map((partida) => partida.id),
  );
  const quemConvidou = [...minhas.values()].flatMap(({ convidadoPor }) => convidadoPor ?? []);
  const nomes = await pessoas.nomesDe([...new Set([...partidas.flatMap(idsDe), ...quemConvidou])]);
  const comFila = partidas.filter(
    (partida) => ehAdmin(partida, id) || minhas.get(partida.id)?.situacao === 'espera',
  );
  const fila = await participacoes.nasPartidas(
    comFila.map((partida) => partida.id),
    ['pendente', 'espera'],
  );
  const lugares = await participacoes.emAberto([id], agora);
  return { id, nomes, minhas, fila, lugares };
}

function idsDe({ organizadorId, confirmados, convidados, coOrganizadores }: Partida): string[] {
  const gente = [...confirmados, ...convidados, ...coOrganizadores];
  return [organizadorId, ...gente.map(({ pessoaId }) => pessoaId)];
}

function mostrar(completa: Partida, quemVe: QuemVe | null, agora: Date): PartidaVista {
  const { organizadorId, confirmados, convidados, coOrganizadores, orientacoes, ...partida } =
    completa;
  const souAdmin = quemVe !== null && ehAdmin(completa, quemVe.id);
  const souConfirmado = quemVe !== null && estaConfirmado(completa, quemVe.id);
  const nomeDe = (id: string) => quemVe?.nomes.get(id) ?? '';
  const comNome = ({ pessoaId }: { pessoaId: string }) => ({
    pessoaId,
    nome: nomeDe(pessoaId),
    eu: pessoaId === quemVe?.id,
  });
  const fila = quemVe?.fila.filter(({ partidaId }) => partidaId === completa.id) ?? [];

  const minha = meuLugar(completa, quemVe?.minhas.get(completa.id), fila, nomeDe, agora);
  const convidado = minha?.situacao === 'convidado';
  const podeEntrar = agora < completa.inicio && (convidado || (minha === null && !souAdmin));
  const { joga, sai } = noHorario(completa, (podeEntrar && quemVe?.lugares) || [], agora);

  return {
    partida,
    quantosConfirmados: confirmados.length,
    vagasRestantes: vagasRestantes(completa),
    faltamParaOMinimo: faltamParaOMinimo(completa),
    situacao: situacaoDa(completa, agora),
    souAdmin,
    souOrganizador: quemVe?.id === organizadorId,
    souConfirmado,
    organizador: quemVe && nomeDe(organizadorId),
    confirmados:
      quemVe && confirmados.map(({ pessoaId, posicoes }) => ({ nome: nomeDe(pessoaId), posicoes })),
    orientacoes: souAdmin || souConfirmado ? orientacoes : null,
    minha,
    pedidosPendentes: souAdmin
      ? fila.filter((pedido) => esperaResposta(pedido, completa, agora)).length
      : null,
    convidados: souAdmin ? convidados.map(comNome) : null,
    coOrganizadores: souAdmin ? coOrganizadores.map(comNome) : null,
    outroJogo: joga,
    vaiSairDe: convidado ? sai : [],
  };
}

/**
 * Quem cancelou ou não tem mais convite não está na partida. Com o jogo começado, ninguém mais
 * espera nada (RN-31).
 */
function meuLugar(
  partida: Partida,
  minha: Participacao | undefined,
  fila: readonly Participacao[],
  nomeDe: (id: string) => string,
  agora: Date,
): MeuLugar | null {
  if (!minha) {
    return null;
  }
  const { situacao, posicoes, pedidoEm, pessoaId, convidadoPor } = minha;
  if (
    situacao === 'cancelado' ||
    situacao === 'convite-recusado' ||
    situacao === 'convite-expirado' ||
    situacao === 'convite-cancelado' ||
    (situacao === 'convidado' && !conviteVale(partida, minha, agora))
  ) {
    return null;
  }
  const espera = situacao === 'pendente' || situacao === 'espera';
  if (espera && agora >= partida.inicio) {
    return null;
  }
  const naEspera = fila.filter((uma) => uma.situacao === 'espera');
  const lugar = naEspera.findIndex((uma) => uma.pessoaId === pessoaId) + 1;
  return {
    situacao,
    posicoes,
    pedidoEm,
    lugarNaEspera: situacao === 'espera' ? lugar : null,
    convidadoPor: situacao === 'convidado' && convidadoPor ? nomeDe(convidadoPor) : null,
    conviteAte: situacao === 'convidado' ? limiteDoConvite(partida, minha.convidadoEm!) : null,
  };
}
