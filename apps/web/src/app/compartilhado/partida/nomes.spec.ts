import { nomeDasPosicoes, nomeDoJogo, publicoDoJogo, regrasDoJogo, textoDoMinimo } from './nomes';

describe('nomes da partida', () => {
  it('o jogo e para quem ele é', () => {
    expect(nomeDoJogo({ modalidade: 'quadra', formato: '6x6' })).toBe('Vôlei de quadra, 6x6');
    expect(nomeDoJogo({ modalidade: 'futevolei', formato: '2x2' })).toBe('Futevôlei, 2x2');
    expect(
      publicoDoJogo({ categoria: 'misto', nivel: { de: 'intermediario', ate: 'avancado' } }),
    ).toBe('Misto, intermediário a avançado');
    expect(
      publicoDoJogo({ categoria: 'feminino', nivel: { de: 'iniciante', ate: 'iniciante' } }),
    ).toBe('Feminino, iniciante');
    expect(publicoDoJogo({ categoria: 'masculino', nivel: null })).toBe('Masculino, nível livre');
  });

  it('as posições de uma pessoa', () => {
    expect(nomeDasPosicoes(['ponteiro', 'oposto'])).toBe('Ponteiro, oposto');
    expect(nomeDasPosicoes([])).toBe('');
  });

  it('quanto falta para o mínimo', () => {
    expect(textoDoMinimo(9)).toBe('faltam 9 para o mínimo');
    expect(textoDoMinimo(1)).toBe('falta 1 para o mínimo');
    expect(textoDoMinimo(0)).toBe('time fechado');
  });

  it('as regras combinadas, só as que existem no jogo (RN-116)', () => {
    expect(
      regrasDoJogo({ jeitoDeJogar: 'posicoes', bloqueioContaToque: false, usaLibero: true }),
    ).toEqual(['Posições definidas', 'Bloqueio não conta toque', 'Com líbero']);
    expect(
      regrasDoJogo({ jeitoDeJogar: 'rodizio', bloqueioContaToque: true, usaLibero: null }),
    ).toEqual(['Rodízio completo', 'Bloqueio conta toque']);
    expect(regrasDoJogo({ jeitoDeJogar: null, bloqueioContaToque: null, usaLibero: null })).toEqual(
      [],
    );
  });
});
