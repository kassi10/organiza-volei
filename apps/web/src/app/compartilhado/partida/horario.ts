/** O horário da partida é sempre o de Chapecó, qualquer que seja o fuso do celular. */
const FUSO = 'America/Sao_Paulo';

const DIA = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
});
const SEMANA = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, weekday: 'long' });
const HORA = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
});
// O formato sueco escreve AAAA-MM-DD.
const DATA = new Intl.DateTimeFormat('sv-SE', { timeZone: FUSO });

/** '2026-12-24T23:00:00Z' → 'qui, 24/12' */
export function formatarDia(iso: string): string {
  const { weekday, day, month } = partes(DIA, iso);
  return `${weekday.replace('.', '')}, ${day}/${month}`;
}

/** '20h às 22h', '19h30 às 21h' ou '23h à 1h' */
export function formatarHorario(inicio: string, duracaoMin: number): string {
  const fim = new Date(new Date(inicio).getTime() + duracaoMin * 60_000).toISOString();
  return `${formatarHora(inicio)} ${comArtigo(fim)}`;
}

/** 'qui, 24/12, às 20h' */
export function formatarMomento(iso: string): string {
  return `${formatarDia(iso)}, ${comArtigo(iso)}`;
}

/** 'hoje, às 18h02' ou 'qui, 24/12, às 18h02' */
export function formatarQuando(iso: string, agora = new Date()): string {
  const hoje = diaEmChapeco(new Date(iso)) === diaEmChapeco(agora);
  return hoje ? `hoje, ${comArtigo(iso)}` : formatarMomento(iso);
}

export function jaComecou({ inicio }: { inicio: string }): boolean {
  return new Date(inicio) <= new Date();
}

/** 'Quinta, 24/12, às 20h' */
export function formatarMomentoPorExtenso(iso: string): string {
  const semana = SEMANA.format(new Date(iso)).replace('-feira', '');
  const [, data] = formatarDia(iso).split(', ');
  return `${semana[0].toUpperCase()}${semana.slice(1)}, ${data}, ${comArtigo(iso)}`;
}

/** O dia em Chapecó, como os campos de data usam: AAAA-MM-DD. */
export function diaEmChapeco(instante: Date): string {
  return DATA.format(instante);
}

/**
 * O instante de um dia (AAAA-MM-DD) e uma hora (HH:MM) em Chapecó, ou null se falta algum. Serve
 * para as sugestões da tela, e por isso usa a diferença fixa, sem horário de verão desde 2019.
 * Quem decide é a API.
 */
export function instanteDe(data: string, hora: string): Date | null {
  const instante = new Date(`${data}T${hora}:00-03:00`);
  // O JavaScript transforma 30 de fevereiro em 2 de março, em vez de recusar.
  return Number.isNaN(instante.getTime()) || diaEmChapeco(instante) !== data ? null : instante;
}

function formatarHora(iso: string): string {
  const { hour, minute } = partes(HORA, iso);
  return `${Number(hour)}h${minute === '00' ? '' : minute}`;
}

function comArtigo(iso: string): string {
  const hora = formatarHora(iso);
  return `${hora.startsWith('1h') ? 'à' : 'às'} ${hora}`;
}

function partes(formato: Intl.DateTimeFormat, iso: string): Record<string, string> {
  return Object.fromEntries(
    formato.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]),
  );
}
