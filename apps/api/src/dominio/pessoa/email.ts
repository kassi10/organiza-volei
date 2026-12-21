import { ErroDeRegra } from '../comum/erro-de-regra.js';

const TAMANHO_MAXIMO = 254;
export const FORMATO_DO_EMAIL = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:".]+$/;

/** Confere só o formato. Quem prova que o e-mail é da pessoa é o código ou o Google. */
export function lerEmail(texto: string): string {
  const email = texto.trim().toLowerCase();
  if (email.length > TAMANHO_MAXIMO || !FORMATO_DO_EMAIL.test(email)) {
    throw new ErroDeRegra('EMAIL_INVALIDO');
  }
  return email;
}
