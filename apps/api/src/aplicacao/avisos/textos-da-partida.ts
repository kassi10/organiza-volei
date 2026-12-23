import type { Modalidade } from '../../dominio/partida/opcoes.js';
import type { Partida } from '../../dominio/partida/partida.js';
import type { MotivoDaRecusa } from '../../dominio/participacao/participacao.js';

type Jogo = Pick<Partida, 'modalidade' | 'inicio'>;

const FUSO = 'America/Sao_Paulo';
const DIA = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
});
const HORA = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
});

const MODALIDADE: Record<Modalidade, string> = {
  quadra: 'Vôlei de quadra',
  areia: 'Vôlei de areia',
  futevolei: 'Futevôlei',
};

export const MOTIVO: Record<MotivoDaRecusa, string> = {
  'time-fechado': 'time já fechado com o grupo',
  nivel: 'nível diferente do esperado',
  historico: 'histórico de faltas ou desistências tardias',
};

export function nomeDaModalidade({ modalidade }: Pick<Partida, 'modalidade'>): string {
  return MODALIDADE[modalidade];
}

/** 'Vôlei de quadra, qui 24/12' */
export function jogoDoDia(partida: Jogo): string {
  return `${nomeDaModalidade(partida)}, ${dia(partida.inicio)}`;
}

/** 'Vôlei de quadra, qui 24/12 às 20h' */
export function jogoEHora(partida: Jogo): string {
  return `${jogoDoDia(partida)} ${horaDoJogo(partida)}`;
}

/** 'qui 24/12 às 20h' */
export function diaEHora(instante: Date): string {
  return `${dia(instante)} ${horaDe(instante)}`;
}

/** 'às 20h', 'às 19h30' ou 'à 1h' */
export function horaDoJogo({ inicio }: Pick<Partida, 'inicio'>): string {
  return horaDe(inicio);
}

function dia(instante: Date): string {
  const { weekday, day, month } = partes(DIA, instante);
  return `${weekday.replace('.', '')} ${day}/${month}`;
}

function horaDe(instante: Date): string {
  const { hour, minute } = partes(HORA, instante);
  const hora = Number(hour);
  return `${hora === 1 ? 'à' : 'às'} ${hora}h${minute === '00' ? '' : minute}`;
}

/** '1 vaga', '3 vagas' */
export function contar(quantos: number, um: string, varios: string): string {
  return `${quantos} ${quantos === 1 ? um : varios}`;
}

function partes(formato: Intl.DateTimeFormat, instante: Date): Record<string, string> {
  return Object.fromEntries(
    formato.formatToParts(instante).map(({ type, value }) => [type, value]),
  );
}
