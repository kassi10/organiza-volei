import { ErroDeRegra } from '../comum/erro-de-regra.js';

const TAMANHO_MINIMO = 2;
const TAMANHO_MAXIMO = 80;

export function lerNome(texto: string): string {
  const nome = texto.trim().replace(/\s+/g, ' ');
  const temLetra = /\p{L}/u.test(nome);
  if (!temLetra || nome.length < TAMANHO_MINIMO || nome.length > TAMANHO_MAXIMO) {
    throw new ErroDeRegra('NOME_INVALIDO');
  }
  return nome;
}
