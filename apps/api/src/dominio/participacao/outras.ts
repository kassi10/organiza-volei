import { type Horario, noMesmoHorario } from '../partida/horario.js';
import type { Partida } from '../partida/partida.js';
import { conviteVale } from './convidar.js';
import type { Participacao } from './participacao.js';

/** Onde uma pessoa está, e o bastante da partida para comparar o horário e dizer qual é. */
export interface LugarEmPartida {
  partida: Pick<
    Partida,
    'id' | 'codigo' | 'modalidade' | 'formato' | 'inicio' | 'duracaoMin' | 'prazoParaFechar'
  >;
  minha: Participacao;
}

export interface NoHorario {
  /** Onde ela já está confirmada, e por isso não pode entrar em outra (RN-35). */
  joga: LugarEmPartida | null;
  /** De onde ela sai ao ser confirmada (RN-37). */
  sai: LugarEmPartida[];
}

/** Os lugares da pessoa nas outras partidas que se sobrepõem a esta. Sem id, esta ainda vai nascer. */
export function noHorario(
  esta: Horario & { id?: string },
  lugares: readonly LugarEmPartida[],
  agora: Date,
): NoHorario {
  const outras = lugares.filter(
    ({ partida }) => partida.id !== esta.id && noMesmoHorario(partida, esta),
  );
  return {
    joga: outras.find(({ minha }) => minha.situacao === 'confirmado') ?? null,
    sai: outras.filter((lugar) => aindaEspera(lugar, agora)),
  };
}

/** Não é desistência (RN-37), e ela pode pedir de novo se o horário vagar. */
export function sairPorOutra(minha: Participacao): Participacao {
  return {
    ...minha,
    situacao: minha.situacao === 'convidado' ? 'convite-recusado' : 'cancelado',
  };
}

function aindaEspera({ partida, minha }: LugarEmPartida, agora: Date): boolean {
  const { situacao } = minha;
  return situacao === 'convidado'
    ? conviteVale(partida, minha, agora)
    : (situacao === 'pendente' || situacao === 'espera') && agora < partida.inicio;
}
