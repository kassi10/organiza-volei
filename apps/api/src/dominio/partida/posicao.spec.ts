import type { OpcoesDoJogo } from './opcoes.js';
import { lerPosicoes, type Posicao, posicoesPossiveis } from './posicao.js';

const POSICOES: OpcoesDoJogo = {
  modalidade: 'quadra',
  formato: '6x6',
  jeitoDeJogar: 'posicoes',
  bloqueioContaToque: false,
  usaLibero: false,
};
const COM_LIBERO: OpcoesDoJogo = { ...POSICOES, usaLibero: true };
const LEVANTADOR: OpcoesDoJogo = { ...POSICOES, jeitoDeJogar: 'levantador' };
const RODIZIO: OpcoesDoJogo = { ...POSICOES, jeitoDeJogar: 'rodizio', usaLibero: null };

describe('posições', () => {
  it.each<[string, OpcoesDoJogo, Posicao[]]>([
    ['levantador definido', LEVANTADOR, ['levantador', 'resto', 'qualquer']],
    ['posições definidas', POSICOES, ['levantador', 'ponteiro', 'central', 'oposto', 'qualquer']],
    [
      'posições definidas com líbero',
      COM_LIBERO,
      ['levantador', 'ponteiro', 'central', 'oposto', 'libero', 'qualquer'],
    ],
    ['rodízio completo', RODIZIO, []],
  ])('opções de %s (RN-107 e RN-116)', (_nome, opcoes, possiveis) => {
    expect(posicoesPossiveis(opcoes)).toEqual(possiveis);
  });

  it('marca uma ou mais, na ordem das opções (RN-108)', () => {
    expect(lerPosicoes(POSICOES, ['central', 'ponteiro'])).toEqual(['ponteiro', 'central']);
    expect(lerPosicoes(POSICOES, ['qualquer'])).toEqual(['qualquer']);
    expect(lerPosicoes(COM_LIBERO, ['libero'])).toEqual(['libero']);
  });

  it.each<[string, Posicao[]]>([
    ['nenhuma', []],
    ['"qualquer" com outra', ['qualquer', 'central']],
    ['líbero numa partida sem líbero', ['libero']],
    ['a mesma duas vezes', ['central', 'central']],
    ['a de outro jeito de jogar', ['resto']],
  ])('recusa %s (RN-108)', (_nome, marcadas) => {
    expect(() => lerPosicoes(POSICOES, marcadas)).toThrow(
      expect.objectContaining({ codigo: 'POSICAO_INVALIDA' }),
    );
  });

  it('onde não se pede posição, ignora o que veio marcado (RN-109)', () => {
    expect(lerPosicoes(RODIZIO, ['central'])).toEqual([]);
  });
});
