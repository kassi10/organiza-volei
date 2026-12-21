import { ErroDeRegra } from '../../dominio/comum/erro-de-regra.js';
import { type NoHorario, noHorario, sairPorOutra } from '../../dominio/participacao/outras.js';
import type { Partida } from '../../dominio/partida/partida.js';
import type { Participacoes } from '../portas/participacoes.js';

/** O que cada pessoa tem no horário desta partida. Quem chama já travou as pessoas. */
export async function outrasNoHorario(
  participacoes: Participacoes,
  partida: Partida,
  pessoaIds: readonly string[],
  agora: Date,
): Promise<Map<string, NoHorario>> {
  const lugares = await participacoes.emAberto(pessoaIds, agora);
  return new Map(
    pessoaIds.map((id) => [
      id,
      noHorario(
        partida,
        lugares.filter(({ minha }) => minha.pessoaId === id),
        agora,
      ),
    ]),
  );
}

/** Quem já está confirmado em outra não entra nesta (RN-35). */
export function exigirHorarioLivre({ joga }: NoHorario): void {
  if (joga) {
    throw new ErroDeRegra('JA_JOGA_NO_HORARIO');
  }
}

/**
 * Tira quem acabou de ser confirmado dos pedidos, das listas de espera e dos convites no mesmo
 * horário (RN-37). Devolve os códigos dessas partidas, para o aviso. Elas não precisam de trava:
 * sair só libera vaga, e toda mudança no lugar de alguém trava a pessoa (documento 14, seção 5.8).
 */
export async function tirarDasOutras(
  participacoes: Participacoes,
  { sai }: NoHorario,
): Promise<string[]> {
  await participacoes.salvar(sai.map(({ minha }) => sairPorOutra(minha)));
  return sai.map(({ partida }) => partida.codigo);
}
