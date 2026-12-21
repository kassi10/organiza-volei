import { comparacao, contar } from './textos';

describe('Textos do painel', () => {
  it('a comparação mostra a diferença com a semana anterior, com seta (D-120)', () => {
    expect(comparacao({ semana: 5, anterior: 2 })).toBe('↑ 3');
    expect(comparacao({ semana: 1, anterior: 2 })).toBe('↓ 1');
    expect(comparacao({ semana: 0, anterior: 0 })).toBe('igual');
  });

  it('contar usa o singular só para um', () => {
    expect(contar(1, 'aberto', 'abertos')).toBe('1 aberto');
    expect(contar(0, 'aberto', 'abertos')).toBe('0 abertos');
    expect(contar(3, 'aberto', 'abertos')).toBe('3 abertos');
  });
});
