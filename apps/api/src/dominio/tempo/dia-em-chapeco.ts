// O formato sueco escreve a data como AAAA-MM-DD.
const FORMATO = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' });

/** O dia no calendário de Chapecó, AAAA-MM-DD, qualquer que seja o fuso do servidor. */
export function diaEmChapeco(instante: Date): string {
  return FORMATO.format(instante);
}
