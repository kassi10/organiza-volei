import { alternarPosicao, posicoesPossiveis } from './posicoes';

describe('posições', () => {
  it('RN-108: jogo em qualquer não se combina com outra posição', () => {
    expect(alternarPosicao(['ponteiro'], 'oposto')).toEqual(['ponteiro', 'oposto']);
    expect(alternarPosicao(['ponteiro', 'oposto'], 'ponteiro')).toEqual(['oposto']);
    expect(alternarPosicao(['ponteiro', 'oposto'], 'qualquer')).toEqual(['qualquer']);
    expect(alternarPosicao(['qualquer'], 'central')).toEqual(['central']);
  });

  it('RN-107 e RN-116: cada jeito de jogar tem as suas, e o líbero só se a partida usa', () => {
    expect(posicoesPossiveis({ jeitoDeJogar: 'rodizio', usaLibero: true })).toEqual([]);
    expect(posicoesPossiveis({ jeitoDeJogar: null, usaLibero: null })).toEqual([]);
    expect(posicoesPossiveis({ jeitoDeJogar: 'levantador', usaLibero: true })).toEqual([
      'levantador',
      'resto',
      'qualquer',
    ]);
    const posicoes = ['levantador', 'ponteiro', 'central', 'oposto', 'qualquer'];
    expect(posicoesPossiveis({ jeitoDeJogar: 'posicoes', usaLibero: false })).toEqual(posicoes);
    expect(posicoesPossiveis({ jeitoDeJogar: 'posicoes', usaLibero: true })).toContain('libero');
  });
});
