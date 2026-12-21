import { ErroDeRegra } from '../comum/erro-de-regra.js';

const TAMANHO_MAXIMO = 10;
const MINIMA_CM = 100;
const MAXIMA_CM = 250;
const EM_METROS = /^(\d)(?:[.,](\d{1,2}))?$/;
const EM_CENTIMETROS = /^\d{3}$/;

/** Lê a altura em metros (1,78) ou centímetros (178). É opcional: vazia, devolve null (RN-120). */
export function lerAltura(texto: string): number | null {
  const digitada = texto.trim();
  // Antes da expressão abaixo, que levaria segundos num texto enorme e pararia a API inteira.
  if (digitada.length > TAMANHO_MAXIMO) {
    throw new ErroDeRegra('ALTURA_INVALIDA');
  }
  const altura = digitada.replace(/\s*m$/i, '');
  if (altura === '') {
    return null;
  }
  const centimetros = emCentimetros(altura);
  if (centimetros === null || centimetros < MINIMA_CM || centimetros > MAXIMA_CM) {
    throw new ErroDeRegra('ALTURA_INVALIDA');
  }
  return centimetros;
}

function emCentimetros(altura: string): number | null {
  if (EM_CENTIMETROS.test(altura)) {
    return Number(altura);
  }
  const [, metros, fracao = ''] = EM_METROS.exec(altura) ?? [];
  // Junta os dígitos em vez de multiplicar: 1,1 × 100 não dá 110 exato.
  return metros ? Number(metros + fracao.padEnd(2, '0')) : null;
}
