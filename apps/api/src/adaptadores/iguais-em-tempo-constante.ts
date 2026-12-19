import { timingSafeEqual } from 'node:crypto';

/** Compara em tempo constante, para a demora da resposta não revelar o segredo aos poucos. */
export function iguaisEmTempoConstante(recebido: string, esperado: string): boolean {
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}
