import { ErroDeRegra } from '../comum/erro-de-regra.js';
import type { OpcoesDoJogo } from './opcoes.js';

export type Posicao =
  'levantador' | 'resto' | 'ponteiro' | 'central' | 'oposto' | 'libero' | 'qualquer';

/** As opções que a pessoa pode marcar nesta partida. Vazia quando a partida não pede (RN-107). */
export function posicoesPossiveis({ jeitoDeJogar, usaLibero }: OpcoesDoJogo): Posicao[] {
  if (jeitoDeJogar === 'levantador') {
    return ['levantador', 'resto', 'qualquer'];
  }
  if (jeitoDeJogar === 'posicoes') {
    const libero: Posicao[] = usaLibero ? ['libero'] : [];
    return ['levantador', 'ponteiro', 'central', 'oposto', ...libero, 'qualquer'];
  }
  return [];
}

/** Uma ou mais posições, ou só "jogo em qualquer" (RN-108). */
export function lerPosicoes(opcoes: OpcoesDoJogo, marcadas: readonly Posicao[]): Posicao[] {
  const possiveis = posicoesPossiveis(opcoes);
  if (possiveis.length === 0) {
    return [];
  }
  const lidas = possiveis.filter((posicao) => marcadas.includes(posicao));
  const sobrouAlguma = lidas.length !== marcadas.length;
  const qualquerComOutra = lidas.includes('qualquer') && lidas.length > 1;
  if (lidas.length === 0 || sobrouAlguma || qualquerComOutra) {
    throw new ErroDeRegra('POSICAO_INVALIDA');
  }
  return lidas;
}
