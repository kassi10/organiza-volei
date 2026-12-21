import { ErroDeRegra } from '../comum/erro-de-regra.js';

/** Lê um texto livre e opcional. Vazio, devolve null. As quebras de linha ficam. */
export function lerTexto(texto: string, limite: number): string | null {
  // O Postgres recusa o caractere nulo.
  const lido = texto.replaceAll('\u0000', '').trim();
  if (lido.length > limite) {
    throw new ErroDeRegra('TEXTO_LONGO');
  }
  return lido === '' ? null : lido;
}
