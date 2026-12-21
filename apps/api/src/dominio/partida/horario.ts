import { fimDa, type Partida } from './partida.js';

export type Horario = Pick<Partida, 'inicio' | 'duracaoMin'>;

/** Têm algum minuto em comum (RN-37). Uma que começa quando a outra termina não conta (D-113). */
export function noMesmoHorario(a: Horario, b: Horario): boolean {
  return a.inicio < fimDa(b) && b.inicio < fimDa(a);
}
