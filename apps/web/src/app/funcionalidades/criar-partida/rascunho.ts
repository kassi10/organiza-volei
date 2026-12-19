import type {
  Categoria,
  Formato,
  JeitoDeJogar,
  Modalidade,
  NovaPartida,
  Posicao,
  Prazo,
} from '@voleka/contratos';
import { instanteDe } from '../../compartilhado/partida/horario';
import { posicoesPossiveis } from '../../compartilhado/partida/posicoes';
import {
  FORMATOS,
  minimoSugerido,
  type OpcaoDeNivel,
  pedePosicao,
  prazoSugerido,
  temJeitoDeJogar,
  vagasSugeridas,
} from './sugestoes';

/** O que a pessoa já preencheu. Fica null o que ela ainda não escolheu. */
export interface Rascunho {
  modalidade: Modalidade | null;
  categoria: Categoria | null;
  niveis: OpcaoDeNivel[];
  formato: Formato | null;
  jeitoDeJogar: JeitoDeJogar | null;
  bloqueioContaToque: boolean | null;
  usaLibero: boolean | null;
  outrasRegras: string;
  data: string;
  hora: string;
  duracaoMin: number | null;
  /** A pessoa marcou "Outra" e digita os minutos. */
  outraDuracao: boolean;
  temQuadra: boolean | null;
  quadra: string;
  endereco: string;
  vagas: number | null;
  minimo: number | null;
  organizadorJoga: boolean;
  posicoes: Posicao[];
  prazoParaFechar: Prazo | null;
  prazoParaDesistir: Prazo | null;
  preco: string;
  orientacoes: string;
  publica: boolean;
}

export const VAZIO: Rascunho = {
  modalidade: null,
  categoria: null,
  niveis: [],
  formato: null,
  jeitoDeJogar: null,
  bloqueioContaToque: null,
  usaLibero: null,
  outrasRegras: '',
  data: '',
  hora: '',
  duracaoMin: 120,
  outraDuracao: false,
  temQuadra: null,
  quadra: '',
  endereco: '',
  vagas: null,
  minimo: null,
  organizadorJoga: true,
  posicoes: [],
  prazoParaFechar: null,
  prazoParaDesistir: null,
  preco: '',
  orientacoes: '',
  publica: true,
};

/** Trocar a modalidade recomeça o que depende dela. */
export function trocaDeModalidade(modalidade: Modalidade): Partial<Rascunho> {
  const { formato, jeitoDeJogar, bloqueioContaToque, usaLibero, posicoes, vagas, minimo } = VAZIO;
  return {
    modalidade,
    formato,
    jeitoDeJogar,
    bloqueioContaToque,
    usaLibero,
    posicoes,
    vagas,
    minimo,
  };
}

/** Põe a sugestão no que a pessoa não escolheu, e tira o que não existe naquele jogo. */
export function comSugestoes(rascunho: Rascunho, agora: Date): Rascunho {
  const { modalidade } = rascunho;
  if (!modalidade) {
    return rascunho;
  }
  const formato = rascunho.formato ?? FORMATOS[modalidade][0];
  const jeitoDeJogar = temJeitoDeJogar(modalidade, formato) ? rascunho.jeitoDeJogar : null;
  const usaLibero = pedePosicao(jeitoDeJogar) ? (rascunho.usaLibero ?? false) : null;
  const possiveis = posicoesPossiveis({ jeitoDeJogar, usaLibero });
  const vagas = rascunho.vagas ?? vagasSugeridas(formato);
  const inicio = instanteDe(rascunho.data, rascunho.hora);
  const prazo = inicio && prazoSugerido(inicio, agora);

  return {
    ...rascunho,
    formato,
    jeitoDeJogar,
    bloqueioContaToque:
      modalidade === 'futevolei' ? null : (rascunho.bloqueioContaToque ?? modalidade === 'areia'),
    usaLibero,
    vagas,
    minimo: Math.min(rascunho.minimo ?? minimoSugerido(formato, vagas), vagas),
    posicoes: rascunho.posicoes.filter((posicao) => possiveis.includes(posicao)),
    prazoParaFechar: rascunho.prazoParaFechar ?? prazo,
    prazoParaDesistir: rascunho.prazoParaDesistir ?? prazo,
  };
}

export interface Falta {
  campo: string;
  mensagem: string;
  /** Estava certo quando a pessoa preencheu, e o tempo passou. */
  venceu?: true;
}

/** O primeiro campo do passo que impede de continuar, ou null. A API confere tudo de novo. */
export function oQueFalta(passo: number, valores: Rascunho, agora: Date): Falta | null {
  switch (passo) {
    case 1:
      return faltaNoJogo(valores);
    case 2:
      return faltaNoQuando(valores, agora);
    case 3:
      return faltaNasVagas(valores, agora);
    default:
      return null;
  }
}

const ESCOLHA = 'Escolha uma opção.';

function faltaNoJogo(valores: Rascunho): Falta | null {
  const { modalidade, formato, categoria, niveis, jeitoDeJogar } = valores;
  if (!modalidade || !formato) {
    return { campo: 'modalidade', mensagem: ESCOLHA };
  }
  if (!categoria) {
    return { campo: 'categoria', mensagem: ESCOLHA };
  }
  if (niveis.length === 0) {
    return { campo: 'nivel', mensagem: ESCOLHA };
  }
  if (!jeitoDeJogar && temJeitoDeJogar(modalidade, formato)) {
    return { campo: 'jeitoDeJogar', mensagem: ESCOLHA };
  }
  return null;
}

function faltaNoQuando(valores: Rascunho, agora: Date): Falta | null {
  const { data, hora, duracaoMin, temQuadra, quadra } = valores;
  const inicio = instanteDe(data, hora);
  if (!inicio) {
    return { campo: 'data', mensagem: 'Confira a data e a hora do jogo.' };
  }
  if (inicio <= agora) {
    return { campo: 'data', mensagem: 'Esse horário já passou. Escolha outro.', venceu: true };
  }
  if (!duracaoMin || duracaoMin < 30 || duracaoMin > 480) {
    return { campo: 'minutos', mensagem: 'A duração vai de 30 minutos a 8 horas.' };
  }
  if (temQuadra === null) {
    return { campo: 'temQuadra', mensagem: ESCOLHA };
  }
  if (temQuadra && quadra.trim() === '') {
    return { campo: 'quadra', mensagem: 'Escreva o nome da quadra.' };
  }
  return null;
}

function faltaNasVagas(valores: Rascunho, agora: Date): Falta | null {
  const { jeitoDeJogar, organizadorJoga, posicoes } = valores;
  if (organizadorJoga && pedePosicao(jeitoDeJogar) && posicoes.length === 0) {
    return { campo: 'posicoes', mensagem: 'Marque sua posição, ou só "Jogo em qualquer".' };
  }
  for (const campo of ['prazoParaFechar', 'prazoParaDesistir'] as const) {
    const inicio = instanteDe(valores.data, valores.hora);
    const prazo = valores[campo];
    if (!prazo) {
      return { campo, mensagem: ESCOLHA };
    }
    const instante = inicio && instanteDoPrazo(prazo, inicio);
    if (!instante || instante <= agora || instante >= inicio) {
      const mensagem = 'Esse prazo precisa ficar entre agora e o início do jogo.';
      return { campo, mensagem, venceu: true };
    }
  }
  return null;
}

export function instanteDoPrazo(prazo: Prazo, inicio: Date): Date | null {
  return 'horasAntes' in prazo
    ? new Date(inicio.getTime() - prazo.horasAntes * 3_600_000)
    : instanteDe(prazo.data, prazo.hora);
}

/** Só com os três primeiros passos completos. */
export function paraEnviar(valores: Rascunho, chave: string): NovaPartida {
  const { niveis, temQuadra, quadra, endereco, outraDuracao, ...resto } = valores;
  return {
    ...(resto as Completo),
    chave,
    nivel: faixaDe(niveis),
    local: temQuadra ? { quadra, endereco } : null,
    posicoes: valores.organizadorJoga ? valores.posicoes : [],
  };
}

type Completo = Omit<NovaPartida, 'chave' | 'nivel' | 'local'>;

export function faixaDe(niveis: readonly OpcaoDeNivel[]): NovaPartida['nivel'] {
  const marcados = niveis.filter((nivel) => nivel !== 'livre');
  return marcados.length === 0 ? null : { de: marcados[0], ate: marcados[marcados.length - 1] };
}
