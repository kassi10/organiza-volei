import { ErroDeRegra } from '../comum/erro-de-regra.js';

const MAXIMO_EM_CENTAVOS = 100_000;
const VALOR = /^(?:R\$ ?)?(\d{1,4})(?:[.,](\d{1,2}))?$/i;

/** Lê o preço em reais e devolve em centavos. É opcional: vazio, devolve null (RN-10). */
export function lerPreco(texto: string): number | null {
  const valor = texto.trim();
  if (valor === '') {
    return null;
  }
  const [, reais, centavos = ''] = VALOR.exec(valor) ?? [];
  const total = reais ? Number(reais + centavos.padEnd(2, '0')) : 0;
  if (total === 0 || total > MAXIMO_EM_CENTAVOS) {
    throw new ErroDeRegra('PRECO_INVALIDO');
  }
  return total;
}
