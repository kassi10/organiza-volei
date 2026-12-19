import { ErroDeRegra } from '../comum/erro-de-regra.js';

const IDADE_MINIMA = 18;
const PRIMEIRO_ANO_ACEITO = '1900';

/**
 * Confere a data de nascimento e os 18 anos (RN-05). As datas são texto, AAAA-MM-DD, que em
 * ordem alfabética também fica em ordem de data.
 */
export function lerNascimento(data: string, hoje: string): string {
  if (!existeNoCalendario(data) || data < PRIMEIRO_ANO_ACEITO || data > hoje) {
    throw new ErroDeRegra('DATA_INVALIDA');
  }
  if (idadeEm(data, hoje) < IDADE_MINIMA) {
    throw new ErroDeRegra('MENOR_DE_18');
  }
  return data;
}

function existeNoCalendario(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }
  const instante = new Date(`${data}T00:00:00Z`);
  // O JavaScript transforma 30 de fevereiro em 2 de março, em vez de recusar.
  return !Number.isNaN(instante.getTime()) && instante.toISOString().startsWith(data);
}

function idadeEm(nascimento: string, hoje: string): number {
  const anos = Number(hoje.slice(0, 4)) - Number(nascimento.slice(0, 4));
  const jaFezAniversario = hoje.slice(5) >= nascimento.slice(5);
  return jaFezAniversario ? anos : anos - 1;
}
