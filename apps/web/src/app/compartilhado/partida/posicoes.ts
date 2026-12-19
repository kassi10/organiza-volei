import type { OpcoesDoJogo, Posicao } from '@voleka/contratos';

export type JogoComPosicoes = Pick<OpcoesDoJogo, 'jeitoDeJogar' | 'usaLibero'>;

/** As que a partida pede. Vazia quando ela não pede nenhuma (RN-107 e RN-109). */
export function posicoesPossiveis({ jeitoDeJogar, usaLibero }: JogoComPosicoes): Posicao[] {
  if (jeitoDeJogar === 'levantador') {
    return ['levantador', 'resto', 'qualquer'];
  }
  if (jeitoDeJogar === 'posicoes') {
    const libero: Posicao[] = usaLibero ? ['libero'] : [];
    return ['levantador', 'ponteiro', 'central', 'oposto', ...libero, 'qualquer'];
  }
  return [];
}

/** "Jogo em qualquer" não se combina com outra posição (RN-108). */
export function alternarPosicao(marcadas: readonly Posicao[], tocada: Posicao): Posicao[] {
  if (tocada === 'qualquer') {
    return ['qualquer'];
  }
  const outras = marcadas.filter((posicao) => posicao !== 'qualquer' && posicao !== tocada);
  return marcadas.includes(tocada) ? outras : [...outras, tocada];
}
