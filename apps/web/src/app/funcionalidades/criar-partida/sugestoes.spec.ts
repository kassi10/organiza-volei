import type { Nivel } from '@voleka/contratos';
import {
  alternarNivel,
  alternarPosicao,
  minimoSugerido,
  type OpcaoDeNivel,
  prazoSugerido,
  vagasSugeridas,
} from './sugestoes';

describe('sugestões', () => {
  it.each([
    ['6x6', 12, 10],
    ['5x5', 10, 8],
    ['4x4', 8, 6],
    ['2x2', 4, 4],
  ] as const)('no %s, %d vagas com mínimo de %d (RN-115 e RN-117)', (formato, vagas, minimo) => {
    expect(vagasSugeridas(formato)).toBe(vagas);
    expect(minimoSugerido(formato, vagas)).toBe(minimo);
  });

  it('o mínimo acompanha as vagas que a pessoa escolheu, sem passar delas', () => {
    expect(minimoSugerido('6x6', 14)).toBe(12);
    expect(minimoSugerido('6x6', 3)).toBe(2);
    expect(minimoSugerido('2x2', 3)).toBe(3);
    expect(minimoSugerido('2x2', 8)).toBe(4);
  });

  // Faltando 24 horas exatas, o prazo de 24 horas venceria agora, e a API recusaria.
  it.each([
    ['mais de 24 horas', '2026-12-20T12:01:00Z', { horasAntes: 24 }],
    ['24 horas', '2026-12-20T12:00:00Z', { horasAntes: 2 }],
    ['mais de 2 horas', '2026-12-19T14:01:00Z', { horasAntes: 2 }],
    ['2 horas', '2026-12-19T14:00:00Z', null],
  ])('RN-59: faltando %s', (_nome, inicio, esperado) => {
    expect(prazoSugerido(new Date(inicio), new Date('2026-12-19T12:00:00Z'))).toEqual(esperado);
  });

  describe('nível', () => {
    const marcar = (...toques: OpcaoDeNivel[]) =>
      toques.reduce<OpcaoDeNivel[]>((marcados, toque) => alternarNivel(marcados, toque), []);

    it('é sempre uma faixa sem buracos (RN-09)', () => {
      const todos: Nivel[] = ['iniciante', 'intermediario', 'avancado'];

      expect(marcar('avancado', 'iniciante')).toEqual(todos);
      expect(marcar('avancado', 'iniciante', 'intermediario')).toEqual(todos);
      expect(marcar('iniciante', 'intermediario', 'iniciante')).toEqual(['intermediario']);
      expect(marcar('iniciante', 'iniciante')).toEqual([]);
    });

    it('livre não se combina com os outros', () => {
      expect(marcar('iniciante', 'livre')).toEqual(['livre']);
      expect(marcar('livre', 'avancado')).toEqual(['avancado']);
    });
  });

  it('RN-108: jogo em qualquer não se combina com outra posição', () => {
    expect(alternarPosicao(['ponteiro'], 'oposto')).toEqual(['ponteiro', 'oposto']);
    expect(alternarPosicao(['ponteiro', 'oposto'], 'ponteiro')).toEqual(['oposto']);
    expect(alternarPosicao(['ponteiro', 'oposto'], 'qualquer')).toEqual(['qualquer']);
    expect(alternarPosicao(['qualquer'], 'central')).toEqual(['central']);
  });
});
