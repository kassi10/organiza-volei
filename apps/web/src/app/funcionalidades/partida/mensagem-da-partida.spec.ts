import { partidaDeTeste } from '../../testes/partida-de-teste';
import { mensagemDaPartida } from './mensagem-da-partida';

const LINK = 'https://voleka.pages.dev/p/abcde23456';

describe('mensagem pronta para o grupo (documento 04, seção 5.3)', () => {
  it('com quadra', () => {
    expect(mensagemDaPartida(partidaDeTeste(), LINK)).toBe(
      [
        '🏐 Vôlei de quadra · 6x6 · Misto · Intermediário a avançado',
        '🎯 Posições definidas',
        '📋 Bloqueio não conta toque · Sem líbero',
        '📅 Quinta, 24/12, às 20h',
        '📍 Arena Exemplo, Rua Exemplo, 123',
        '💰 R$ 20 por pessoa (média)',
        '👥 12 vagas · faltam 9 para o mínimo',
        'Confirme pelo link: https://voleka.pages.dev/p/abcde23456',
      ].join('\n'),
    );
  });

  const linhas = (...mudancas: Parameters<typeof partidaDeTeste>) =>
    mensagemDaPartida(partidaDeTeste(...mudancas), LINK).split('\n');

  it('com local a definir, e quadra sem endereço', () => {
    expect(linhas({ local: null })).toContain(
      '📍 Local a definir (a quadra é reservada quando o time fechar)',
    );
    expect(linhas({ local: { quadra: 'Arena Exemplo', endereco: null } })).toContain(
      '📍 Arena Exemplo',
    );
  });

  it('só entra o que existe na partida', () => {
    const semNada = linhas({
      modalidade: 'futevolei',
      formato: '2x2',
      nivel: null,
      jeitoDeJogar: null,
      bloqueioContaToque: null,
      usaLibero: null,
      precoCentavos: null,
    });

    expect(semNada[0]).toBe('🏐 Futevôlei · 2x2 · Misto · Nível livre');
    expect(semNada.join()).not.toMatch(/🎯|📋|💰/);
  });

  it('o rodízio completo não tem a linha do jeito de jogar, que só vale quando pede posição', () => {
    const rodizio = linhas({ jeitoDeJogar: 'rodizio', usaLibero: null });

    expect(rodizio.join()).not.toContain('🎯');
    expect(rodizio).toContain('📋 Bloqueio não conta toque');
  });

  it('as outras regras entram junto das combinadas', () => {
    expect(linhas({ outrasRegras: '3 sets de 25' })).toContain(
      '📋 Bloqueio não conta toque · Sem líbero · 3 sets de 25',
    );
  });

  it('diz quando o time já fechou, e usa o singular', () => {
    expect(linhas({ faltamParaOMinimo: 0 })).toContain('👥 12 vagas · time fechado');
    expect(linhas({ faltamParaOMinimo: 1 })).toContain('👥 12 vagas · falta 1 para o mínimo');
  });
});
