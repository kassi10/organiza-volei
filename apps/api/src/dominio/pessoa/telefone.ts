import { ErroDeRegra } from '../comum/erro-de-regra.js';

const SO_SIMBOLOS_DE_TELEFONE = /^[\d\s()+.-]+$/;
const CELULAR_COM_DDD = /^[1-9]{2}9\d{8}$/;

/** Lê um celular brasileiro com DDD, do jeito que a pessoa digitar (RN-03). */
export function lerTelefone(texto: string): string {
  const numero = semPrefixo(texto.replace(/\D/g, ''));
  if (!SO_SIMBOLOS_DE_TELEFONE.test(texto) || !CELULAR_COM_DDD.test(numero)) {
    throw new ErroDeRegra('TELEFONE_INVALIDO');
  }
  return `+55${numero}`;
}

/** Tira o 55 do país ou o 0 da operadora. O tamanho separa o 55 do país do DDD 55. */
function semPrefixo(digitos: string): string {
  if (digitos.length === 13 && digitos.startsWith('55')) {
    return digitos.slice(2);
  }
  if (digitos.length === 12 && digitos.startsWith('0')) {
    return digitos.slice(1);
  }
  return digitos;
}
