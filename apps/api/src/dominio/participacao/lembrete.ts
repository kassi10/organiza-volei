import { foraDaMadrugada } from '../tempo/madrugada.js';

const MINUTO_MS = 60_000;
const HORA_MS = 60 * MINUTO_MS;
const DIA_MS = 24 * HORA_MS;

const JANELA_DOS_AVISOS_MS = 15 * MINUTO_MS;
const ESPERA_MS = 12 * HORA_MS;
const ESPERA_PERTO_DO_JOGO_MS = 2 * HORA_MS;

/** O primeiro pedido avisa na hora. Os dos 15 minutos seguintes chegam juntos no fim deles (RN-63). */
export function quandoAvisarDosPedidos(ultimoAviso: Date | null, agora: Date): Date {
  return ultimoAviso ? maisTarde(depois(ultimoAviso, JANELA_DOS_AVISOS_MS), agora) : agora;
}

/**
 * Quando lembrar os admins dos pedidos sem resposta, ou null se não há o que lembrar antes do jogo
 * (RN-70). Recebe a hora de cada pedido que ainda espera.
 */
export function proximoLembrete(
  pedidos: readonly Date[],
  ultimoLembrete: Date | null,
  inicio: Date,
): Date | null {
  const horas = pedidos.map((pedido) => lembreteDe(pedido, ultimoLembrete, inicio).getTime());
  if (horas.length === 0) {
    return null;
  }
  const lembrete = foraDaMadrugada(new Date(Math.min(...horas)));
  return lembrete < inicio ? lembrete : null;
}

function lembreteDe(pedido: Date, ultimoLembrete: Date | null, inicio: Date): Date {
  const completaDuasHoras = depois(pedido, ESPERA_PERTO_DO_JOGO_MS);
  const umDiaDepois = ultimoLembrete && depois(ultimoLembrete, DIA_MS);
  if (ultimoLembrete && umDiaDepois && ultimoLembrete >= completaDuasHoras) {
    return umDiaDepois; // O último lembrete já falou deste pedido.
  }
  const longeDoJogo = maisTarde(depois(pedido, ESPERA_MS), umDiaDepois ?? pedido);
  const pertoDoJogo = maisTarde(completaDuasHoras, depois(inicio, -DIA_MS));
  return longeDoJogo < pertoDoJogo ? longeDoJogo : pertoDoJogo;
}

function depois(instante: Date, ms: number): Date {
  return new Date(instante.getTime() + ms);
}

function maisTarde(a: Date, b: Date): Date {
  return a > b ? a : b;
}
