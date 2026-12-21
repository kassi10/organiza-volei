import { instanteEmChapeco, noRelogioDeChapeco } from './instante-em-chapeco.js';

const COMECA = 23;
const TERMINA = 7;
const HORA_MS = 60 * 60_000;

/** O que cairia entre 23h e 7h, em Chapecó, passa para as 7h. */
export function foraDaMadrugada(instante: Date): Date {
  const { data, hora } = noRelogioDeChapeco(instante);
  if (hora >= TERMINA && hora < COMECA) {
    return instante;
  }
  const dia =
    hora >= COMECA ? noRelogioDeChapeco(new Date(instante.getTime() + HORA_MS)).data : data;
  return instanteEmChapeco(dia, '07:00') ?? instante;
}
