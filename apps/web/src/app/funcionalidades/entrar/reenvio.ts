/** O mesmo limite da API: um código por minuto para cada e-mail. */
export const ESPERA_PARA_REENVIAR_MS = 60_000;
/** O código vale 10 minutos na API. */
export const VALIDADE_DO_CODIGO_MS = 10 * 60_000;

/** Quantos segundos faltam para poder pedir outro código. */
export function segundosQueFaltam(pedidoEm: number, agora: number): number {
  const faltam = Math.ceil((pedidoEm + ESPERA_PARA_REENVIAR_MS - agora) / 1000);
  // Se o relógio do celular foi atrasado, a espera não passa de um minuto.
  return Math.min(Math.max(faltam, 0), ESPERA_PARA_REENVIAR_MS / 1000);
}
