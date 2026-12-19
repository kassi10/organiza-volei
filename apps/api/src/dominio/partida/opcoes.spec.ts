import {
  aceitaFormato,
  type Formato,
  type Modalidade,
  opcoesCoerentes,
  pedePosicao,
  temJeitoDeJogar,
} from './opcoes.js';

const FORMATOS: Formato[] = ['2x2', '4x4', '5x5', '6x6'];

describe('opções do jogo', () => {
  it.each<[Modalidade, Formato[]]>([
    ['quadra', ['4x4', '6x6']],
    ['areia', ['2x2', '4x4', '5x5', '6x6']],
    ['futevolei', ['2x2', '4x4']],
  ])('formatos de %s (RN-115)', (modalidade, aceitos) => {
    expect(FORMATOS.filter((formato) => aceitaFormato(modalidade, formato))).toEqual(aceitos);
  });

  it.each<[Modalidade, Formato[]]>([
    ['quadra', ['4x4', '6x6']],
    ['areia', ['5x5', '6x6']],
    ['futevolei', []],
  ])('em %s, quais formatos têm jeito de jogar (RN-113)', (modalidade, comJeito) => {
    const aceitos = FORMATOS.filter((formato) => aceitaFormato(modalidade, formato));

    expect(aceitos.filter((formato) => temJeitoDeJogar(modalidade, formato))).toEqual(comJeito);
  });

  const quadra = {
    modalidade: 'quadra',
    formato: '6x6',
    jeitoDeJogar: 'posicoes',
    bloqueioContaToque: false,
    usaLibero: false,
  } as const;
  const rodizio = { ...quadra, jeitoDeJogar: 'rodizio', usaLibero: null } as const;
  const areia = {
    modalidade: 'areia',
    formato: '2x2',
    jeitoDeJogar: null,
    bloqueioContaToque: true,
    usaLibero: null,
  } as const;
  const futevolei = { ...areia, modalidade: 'futevolei', bloqueioContaToque: null } as const;

  it.each([
    ['quadra com posições', quadra],
    ['quadra com levantador', { ...quadra, jeitoDeJogar: 'levantador' } as const],
    ['quadra no rodízio', rodizio],
    ['areia 2x2', areia],
    ['areia 6x6', { ...quadra, modalidade: 'areia' } as const],
    ['futevôlei', futevolei],
  ])('%s é aceito (RN-113 e RN-116)', (_nome, opcoes) => {
    expect(opcoesCoerentes(opcoes)).toBe(true);
  });

  it.each([
    ['formato de outra modalidade', { ...quadra, formato: '2x2' } as const],
    ['quadra sem jeito de jogar', { ...rodizio, jeitoDeJogar: null }],
    ['areia 2x2 com jeito de jogar', { ...areia, jeitoDeJogar: 'rodizio' } as const],
    ['quadra sem dizer do bloqueio', { ...quadra, bloqueioContaToque: null }],
    ['futevôlei com bloqueio', { ...futevolei, bloqueioContaToque: true }],
    ['rodízio com líbero', { ...rodizio, usaLibero: false }],
    ['posições sem dizer do líbero', { ...quadra, usaLibero: null }],
  ])('%s é recusado (RN-113, RN-115 e RN-116)', (_nome, opcoes) => {
    expect(opcoesCoerentes(opcoes)).toBe(false);
  });

  it('só o levantador definido e as posições definidas pedem posição (RN-107 e RN-109)', () => {
    expect(pedePosicao(quadra)).toBe(true);
    expect(pedePosicao({ ...quadra, jeitoDeJogar: 'levantador' })).toBe(true);
    expect(pedePosicao(rodizio)).toBe(false);
    expect(pedePosicao(areia)).toBe(false);
    expect(pedePosicao(futevolei)).toBe(false);
  });
});
