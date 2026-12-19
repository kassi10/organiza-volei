import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import type { Partida } from '../../dominio/partida/partida.js';

const CODIGO = /^[a-z2-9]{10}$/;

/** O código vem do link. O que não tem a forma de um código nem chega ao banco. */
export async function acharPartida(
  codigo: string,
  buscar: (codigo: string) => Promise<Partida | null>,
): Promise<Partida> {
  const partida = CODIGO.test(codigo) ? await buscar(codigo) : null;
  if (!partida) {
    throw new ErroDeRegra('PARTIDA_NAO_ENCONTRADA');
  }
  return partida;
}
