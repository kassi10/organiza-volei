import { type CodigoDeErro, ErroDeRegra } from '../comum/erro-de-regra.js';
import { instanteEmChapeco } from '../tempo/instante-em-chapeco.js';
import type { Horario } from './horario.js';
import { type Categoria, type FaixaDeNivel, opcoesCoerentes, type OpcoesDoJogo } from './opcoes.js';
import type { Local, Partida } from './partida.js';
import { lerPosicoes, type Posicao } from './posicao.js';
import { lerPrazo, type Prazo } from './prazos.js';
import { lerPreco } from './preco.js';
import { lerTexto } from './textos.js';

// RN-121
const DURACAO_MIN = { de: 30, ate: 480 };
const VAGAS = { de: 2, ate: 40 };
const LETRAS = { quadra: 80, endereco: 200, outrasRegras: 500, orientacoes: 1000 };

/** O que o organizador preencheu nos 4 passos (documento 04). */
export interface DadosDaPartida extends OpcoesDoJogo {
  categoria: Categoria;
  nivel: FaixaDeNivel;
  outrasRegras: string;
  data: string;
  hora: string;
  duracaoMin: number;
  /** null é local a definir (RN-57). */
  local: { quadra: string; endereco: string } | null;
  vagas: number;
  minimo: number;
  organizadorJoga: boolean;
  posicoes: Posicao[];
  prazoParaFechar: Prazo;
  prazoParaDesistir: Prazo;
  preco: string;
  orientacoes: string;
  publica: boolean;
}

/** Confere tudo na ordem dos passos, para a pessoa corrigir primeiro o que vem primeiro. */
export function criarPartida(
  dados: DadosDaPartida,
  quem: { id: string; codigo: string; organizadorId: string },
  agora: Date,
): Partida {
  if (!opcoesCoerentes(dados)) {
    throw new Error('Opções do jogo que não combinam');
  }
  const { modalidade, categoria, nivel, formato, publica } = dados;
  const { jeitoDeJogar, bloqueioContaToque, usaLibero } = dados;

  const { inicio, duracaoMin } = lerHorario(dados, agora);
  const local = lerLocal(dados.local);

  const vagas = lerInteiro(dados.vagas, VAGAS, 'VAGAS_INVALIDAS');
  const minimo = lerInteiro(dados.minimo, { de: VAGAS.de, ate: vagas }, 'MINIMO_INVALIDO');
  const confirmados = dados.organizadorJoga
    ? [
        {
          pessoaId: quem.organizadorId,
          posicoes: lerPosicoes(dados, dados.posicoes),
          desde: agora,
        },
      ]
    : [];

  return {
    ...quem,
    cidade: 'Chapecó',
    modalidade,
    categoria,
    nivel,
    formato,
    jeitoDeJogar,
    bloqueioContaToque,
    usaLibero,
    inicio,
    duracaoMin,
    local,
    vagas,
    minimo,
    prazoParaFechar: lerPrazo(dados.prazoParaFechar, inicio, agora, 'PRAZO_PARA_FECHAR_INVALIDO'),
    prazoParaDesistir: lerPrazo(
      dados.prazoParaDesistir,
      inicio,
      agora,
      'PRAZO_PARA_DESISTIR_INVALIDO',
    ),
    precoCentavos: lerPreco(dados.preco),
    outrasRegras: lerTexto(dados.outrasRegras, LETRAS.outrasRegras),
    orientacoes: lerTexto(dados.orientacoes, LETRAS.orientacoes),
    publica,
    criadaEm: agora,
    confirmados,
    convidados: [],
    coOrganizadores: [],
  };
}

/** A partida nasceu destes mesmos dados? Só vale enquanto ninguém a mudou depois de criada. */
export function nasceuDe(dados: DadosDaPartida, partida: Partida): boolean {
  const { id, codigo, organizadorId, criadaEm } = partida;
  let outra: Partida;
  try {
    outra = criarPartida(dados, { id, codigo, organizadorId }, criadaEm);
  } catch {
    return false; // Estes dados nem passariam nas regras.
  }
  const organizador = partida.confirmados.filter(({ pessoaId }) => pessoaId === organizadorId);
  const original: Partida = {
    ...partida,
    confirmados: organizador,
    convidados: [],
    coOrganizadores: [],
  };
  return (Object.keys(outra) as (keyof Partida)[]).every(
    (campo) => JSON.stringify(outra[campo]) === JSON.stringify(original[campo]),
  );
}

export type DadosDoHorario = Pick<DadosDaPartida, 'data' | 'hora' | 'duracaoMin'>;

export function lerHorario(dados: DadosDoHorario, agora: Date): Horario {
  return {
    inicio: lerInicio(dados, agora),
    duracaoMin: lerInteiro(dados.duracaoMin, DURACAO_MIN, 'DURACAO_INVALIDA'),
  };
}

function lerInicio({ data, hora }: DadosDoHorario, agora: Date): Date {
  const inicio = instanteEmChapeco(data, hora);
  if (!inicio) {
    throw new ErroDeRegra('HORARIO_INVALIDO');
  }
  if (inicio <= agora) {
    throw new ErroDeRegra('HORARIO_PASSADO');
  }
  const daquiAUmAno = new Date(agora);
  daquiAUmAno.setUTCFullYear(agora.getUTCFullYear() + 1);
  if (inicio > daquiAUmAno) {
    throw new ErroDeRegra('DATA_LONGE');
  }
  return inicio;
}

function lerLocal(local: DadosDaPartida['local']): Local | null {
  if (!local) {
    return null;
  }
  const quadra = lerTexto(local.quadra, LETRAS.quadra);
  if (!quadra) {
    throw new ErroDeRegra('QUADRA_INVALIDA');
  }
  return { quadra, endereco: lerTexto(local.endereco, LETRAS.endereco) };
}

function lerInteiro(
  valor: number,
  { de, ate }: { de: number; ate: number },
  erro: CodigoDeErro,
): number {
  if (!Number.isInteger(valor) || valor < de || valor > ate) {
    throw new ErroDeRegra(erro);
  }
  return valor;
}
