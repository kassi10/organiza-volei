import { ErroDeRegra } from '../comum/erro-de-regra.js';
import { instanteEmChapeco, noRelogioDeChapeco } from '../tempo/instante-em-chapeco.js';
import { type Categoria, type Modalidade, type Nivel, NIVEIS } from './opcoes.js';
import type { Partida } from './partida.js';

export type DiaDoFiltro = 'hoje' | 'amanha' | '7dias' | { data: string };
export type Periodo = 'manha' | 'tarde' | 'noite';

/** O fim não entra. */
export interface Intervalo {
  de: Date;
  ate: Date;
}

/** O que a pessoa procura na lista de jogos (RN-54). null é "tanto faz". */
export interface FiltroDeJogos {
  modalidade: Modalidade | null;
  categoria: Categoria | null;
  nivel: Nivel | null;
  quando: Intervalo | null;
  periodo: Periodo | null;
}

export const SEM_FILTRO: FiltroDeJogos = {
  modalidade: null,
  categoria: null,
  nivel: null,
  quando: null,
  periodo: null,
};

/** A hora em que o jogo começa, de `de` até antes de `ate` (D-96). */
export const HORAS_DO_PERIODO: Record<Periodo, { de: number; ate: number }> = {
  manha: { de: 0, ate: 12 },
  tarde: { de: 12, ate: 18 },
  noite: { de: 18, ate: 24 },
};

// "Próximos 7 dias" tem 8 dias, porque vai até o mesmo dia da semana que vem (D-96).
const DIAS = { hoje: [0, 1], amanha: [1, 2], '7dias': [0, 8] } as const;

export function intervaloDo(dia: DiaDoFiltro, agora: Date): Intervalo {
  if (typeof dia === 'object') {
    return { de: comecoDoDia(dia.data), ate: comecoDoDia(dia.data, 1) };
  }
  const hoje = noRelogioDeChapeco(agora).data;
  const [de, ate] = DIAS[dia];
  return { de: comecoDoDia(hoje, de), ate: comecoDoDia(hoje, ate) };
}

/** As faixas que aceitam o nível. A partida de nível livre aceita todos (RN-09 e D-97). */
export function faixasQueAceitam(nivel: Nivel): { de: Nivel[]; ate: Nivel[] } {
  const posicao = NIVEIS.indexOf(nivel);
  return { de: NIVEIS.slice(0, posicao + 1), ate: NIVEIS.slice(posicao) };
}

/** Só as públicas que ainda não começaram (RN-12 e RN-55), e que passam em todos os filtros. */
export function apareceNaLista(partida: Partida, filtro: FiltroDeJogos, agora: Date): boolean {
  const { modalidade, categoria, nivel, quando, periodo } = filtro;
  return (
    partida.publica &&
    partida.inicio > agora &&
    (modalidade === null || partida.modalidade === modalidade) &&
    (categoria === null || partida.categoria === categoria) &&
    (nivel === null || aceitaNivel(partida, nivel)) &&
    (quando === null || (partida.inicio >= quando.de && partida.inicio < quando.ate)) &&
    (periodo === null || comecaNo(periodo, partida))
  );
}

function aceitaNivel(partida: Partida, nivel: Nivel): boolean {
  const { de, ate } = faixasQueAceitam(nivel);
  return (
    partida.nivel === null || (de.includes(partida.nivel.de) && ate.includes(partida.nivel.ate))
  );
}

function comecaNo(periodo: Periodo, { inicio }: Partida): boolean {
  const { hora } = noRelogioDeChapeco(inicio);
  return hora >= HORAS_DO_PERIODO[periodo].de && hora < HORAS_DO_PERIODO[periodo].ate;
}

/** A meia-noite de Chapecó em que começa o dia, ou um dos dias seguintes. */
function comecoDoDia(data: string, diasDepois = 0): Date {
  const comeco = instanteEmChapeco(data, '00:00');
  if (!comeco) {
    throw new ErroDeRegra('HORARIO_INVALIDO');
  }
  if (diasDepois === 0) {
    return comeco;
  }
  const outro = new Date(`${data}T00:00:00Z`);
  outro.setUTCDate(outro.getUTCDate() + diasDepois);
  return comecoDoDia(outro.toISOString().slice(0, 10));
}
