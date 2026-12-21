/** A partir do ano 1000: antes dele, o JavaScript escreve a data de outro jeito. */
const DATA = /^[1-9]\d{3}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

// O formato sueco escreve AAAA-MM-DD HH:MM:SS.
const NO_RELOGIO_DE_CHAPECO = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'medium',
});

/** O instante em que o relógio de Chapecó marca este dia e esta hora, ou null se não existe. */
export function instanteEmChapeco(data: string, hora: string): Date | null {
  if (!DATA.test(data) || !HORA.test(hora)) {
    return null;
  }
  const comoSeFosseUtc = new Date(`${data}T${hora}:00Z`);
  // O JavaScript transforma 30 de fevereiro em 2 de março, em vez de recusar.
  if (Number.isNaN(comoSeFosseUtc.getTime()) || !comoSeFosseUtc.toISOString().startsWith(data)) {
    return null;
  }
  // A diferença é medida duas vezes porque, perto de uma troca de horário, ela muda no caminho.
  const aproximado = new Date(comoSeFosseUtc.getTime() - diferencaEm(comoSeFosseUtc));
  return new Date(comoSeFosseUtc.getTime() - diferencaEm(aproximado));
}

/** O dia (AAAA-MM-DD) e a hora cheia que o relógio de Chapecó marca neste instante. */
export function noRelogioDeChapeco(instante: Date): { data: string; hora: number } {
  const [data, horario] = NO_RELOGIO_DE_CHAPECO.format(instante).split(' ');
  return { data, hora: Number(horario.slice(0, 2)) };
}

/** Quanto o relógio de Chapecó está adiante do UTC, em milissegundos. Hoje, -3 horas. */
function diferencaEm(instante: Date): number {
  const emChapeco = NO_RELOGIO_DE_CHAPECO.format(instante).replace(' ', 'T');
  return new Date(`${emChapeco}Z`).getTime() - instante.getTime();
}
