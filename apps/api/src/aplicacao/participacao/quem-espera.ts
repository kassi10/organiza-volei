import type { Participacao } from '../../dominio/participacao/participacao.js';
import { esperaResposta } from '../../dominio/participacao/responder.js';
import type { Partida } from '../../dominio/partida/partida.js';
import type { Participacoes } from '../portas/participacoes.js';

/** Os pedidos sem resposta que ainda valem, na ordem em que foram feitos (RN-31). */
export async function quemEspera(
  participacoes: Participacoes,
  partida: Partida,
  agora: Date,
): Promise<Participacao[]> {
  const pendentes = await participacoes.nasPartidas([partida.id], ['pendente']);
  return pendentes.filter((pedido) => esperaResposta(pedido, partida, agora));
}
