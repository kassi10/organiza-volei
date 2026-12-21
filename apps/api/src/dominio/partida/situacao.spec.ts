import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import type { Partida } from './partida.js';
import { ehAdmin, faltamParaOMinimo, vagasRestantes } from './partida.js';
import { situacaoDa } from './situacao.js';

const confirmados = (quantos: number): Partida['confirmados'] =>
  Array.from({ length: quantos }, (_, i) => ({
    pessoaId: `pessoa-${i + 1}`,
    posicoes: ['qualquer'],
    desde: new Date('2026-12-19T12:00:00Z'),
  }));

describe('situação da partida', () => {
  const ANTES_DO_PRAZO = new Date('2026-12-23T22:59:59Z');
  const NO_PRAZO = new Date('2026-12-23T23:00:00Z');
  const NO_INICIO = new Date('2026-12-24T23:00:00Z');
  const comConfirmados = (quantos: number) => partidaDeTeste({ confirmados: confirmados(quantos) });

  it('abaixo do mínimo e antes do prazo, está aberta', () => {
    expect(situacaoDa(comConfirmados(9), ANTES_DO_PRAZO)).toBe('aberta');
  });

  it('RN-18: com o mínimo, está confirmada', () => {
    expect(situacaoDa(comConfirmados(10), ANTES_DO_PRAZO)).toBe('confirmada');
    expect(situacaoDa(comConfirmados(10), NO_PRAZO)).toBe('confirmada');
  });

  it('RN-16: o prazo vence sem o mínimo, e ela aguarda decisão', () => {
    expect(situacaoDa(comConfirmados(9), NO_PRAZO)).toBe('aguardando');
  });

  it('RN-17: no horário do jogo, está encerrada', () => {
    expect(situacaoDa(comConfirmados(9), NO_INICIO)).toBe('encerrada');
    expect(situacaoDa(comConfirmados(12), NO_INICIO)).toBe('encerrada');
  });
});

describe('vagas (RN-56)', () => {
  it.each([
    [1, 11, 9],
    [10, 2, 0],
    [12, 0, 0],
  ])('com %d confirmados, restam %d vagas e faltam %d', (quantos, restam, faltam) => {
    const partida = partidaDeTeste({ confirmados: confirmados(quantos) });

    expect(vagasRestantes(partida)).toBe(restam);
    expect(faltamParaOMinimo(partida)).toBe(faltam);
  });
});

it('RN-01: o organizador é admin, e quem só joga não é', () => {
  const partida = partidaDeTeste({ confirmados: confirmados(2) });

  expect(ehAdmin(partida, 'pessoa-1')).toBe(true);
  expect(ehAdmin(partida, 'pessoa-2')).toBe(false);
});
