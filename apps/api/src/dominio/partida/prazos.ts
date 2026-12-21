import { type CodigoDeErro, ErroDeRegra } from '../comum/erro-de-regra.js';
import { instanteEmChapeco } from '../tempo/instante-em-chapeco.js';

/** Em horas antes do jogo, ou com dia e hora no relógio de Chapecó. */
export type Prazo = { horasAntes: number } | { data: string; hora: string };

const HORA_MS = 60 * 60_000;

/** O prazo precisa ficar entre agora e o início do jogo. Senão, lança o erro pedido. */
export function lerPrazo(prazo: Prazo, inicio: Date, agora: Date, erro: CodigoDeErro): Date {
  const instante =
    'horasAntes' in prazo
      ? new Date(inicio.getTime() - prazo.horasAntes * HORA_MS)
      : instanteEmChapeco(prazo.data, prazo.hora);
  // Escrito assim, um número absurdo, que vira uma data inválida, também é recusado.
  const serve = instante !== null && instante > agora && instante < inicio;
  if (!serve) {
    throw new ErroDeRegra(erro);
  }
  return instante;
}
