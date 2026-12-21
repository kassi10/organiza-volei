export const UM_DIA_MS = 24 * 60 * 60 * 1000;
const VALIDADE_MS = 90 * UM_DIA_MS;

/** A sessão dura 90 dias a partir do último uso (documento 14, seção 5.6). */
export function fimDaSessao(usadaEm: Date): Date {
  return new Date(usadaEm.getTime() + VALIDADE_MS);
}
