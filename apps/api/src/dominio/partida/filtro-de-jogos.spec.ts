import { partidaDeTeste } from '../../../test/fakes/partida-de-teste.js';
import {
  apareceNaLista,
  type DiaDoFiltro,
  type FiltroDeJogos,
  intervaloDo,
  SEM_FILTRO,
} from './filtro-de-jogos.js';
import type { Partida } from './partida.js';

const AGORA = new Date('2026-12-19T12:00:00Z');

const aparece = (partida: Partial<Partida>, filtro: Partial<FiltroDeJogos> = {}, agora = AGORA) =>
  apareceNaLista(partidaDeTeste(partida), { ...SEM_FILTRO, ...filtro }, agora);

describe('apareceNaLista', () => {
  it('RN-55: aberta, confirmada, aguardando decisão e lotada aparecem', () => {
    const confirmados = partidaDeTeste().confirmados;

    expect(aparece({})).toBe(true);
    expect(aparece({ minimo: 1 })).toBe(true);
    expect(aparece({ prazoParaFechar: new Date('2026-12-19T11:00:00Z') })).toBe(true);
    expect(aparece({ vagas: 1, confirmados })).toBe(true);
  });

  it('RN-12: a privada não aparece', () => {
    expect(aparece({ publica: false })).toBe(false);
  });

  it('RN-55: no minuto em que o jogo começa, ele sai da lista', () => {
    const { inicio } = partidaDeTeste();

    expect(aparece({}, {}, new Date(inicio.getTime() - 1))).toBe(true);
    expect(aparece({}, {}, inicio)).toBe(false);
  });

  it('RN-54: modalidade e categoria', () => {
    expect(aparece({}, { modalidade: 'quadra', categoria: 'misto' })).toBe(true);
    expect(aparece({}, { modalidade: 'areia' })).toBe(false);
    expect(aparece({}, { categoria: 'feminino' })).toBe(false);
  });

  it.each([
    ['iniciante', true],
    ['intermediario', true],
    ['avancado', false],
  ] as const)('RN-09: a faixa iniciante a intermediário, no filtro %s: %s', (nivel, esperado) => {
    expect(aparece({ nivel: { de: 'iniciante', ate: 'intermediario' } }, { nivel })).toBe(esperado);
    expect(aparece({ nivel: null }, { nivel })).toBe(true); // D-97: livre aceita todos
  });

  // Chapecó está 3 horas atrás do UTC.
  it.each([
    ['2026-12-24T14:59:00Z', 'manha'],
    ['2026-12-24T15:00:00Z', 'tarde'],
    ['2026-12-24T20:59:00Z', 'tarde'],
    ['2026-12-24T21:00:00Z', 'noite'],
    ['2026-12-25T02:59:00Z', 'noite'],
    ['2026-12-25T03:00:00Z', 'manha'],
  ] as const)('D-96: o jogo de %s é da %s', (inicio, esperado) => {
    const periodos = (['manha', 'tarde', 'noite'] as const).filter((periodo) =>
      aparece({ inicio: new Date(inicio) }, { periodo }),
    );

    expect(periodos).toEqual([esperado]);
  });

  it('o intervalo inclui o começo e não o fim', () => {
    const { inicio } = partidaDeTeste();
    const umaHora = 60 * 60_000;

    expect(aparece({}, { quando: { de: inicio, ate: new Date(inicio.getTime() + umaHora) } })).toBe(
      true,
    );
    expect(aparece({}, { quando: { de: new Date(inicio.getTime() - umaHora), ate: inicio } })).toBe(
      false,
    );
  });
});

describe('intervaloDo, sempre pelos dias de Chapecó', () => {
  const dias = (dia: DiaDoFiltro, agora: string) => {
    const { de, ate } = intervaloDo(dia, new Date(agora));
    return [de.toISOString(), ate.toISOString()];
  };

  it('às 22h30 de Chapecó já é amanhã em UTC, e hoje ainda é hoje', () => {
    expect(dias('hoje', '2026-12-20T01:30:00Z')).toEqual([
      '2026-12-19T03:00:00.000Z',
      '2026-12-20T03:00:00.000Z',
    ]);
  });

  it('amanhã, na virada do ano', () => {
    expect(dias('amanha', '2026-12-31T12:00:00Z')).toEqual([
      '2027-01-01T03:00:00.000Z',
      '2027-01-02T03:00:00.000Z',
    ]);
  });

  it('D-96: num sábado, os próximos 7 dias incluem o sábado seguinte inteiro', () => {
    expect(dias('7dias', '2026-12-19T12:00:00Z')).toEqual([
      '2026-12-19T03:00:00.000Z',
      '2026-12-27T03:00:00.000Z',
    ]);
  });

  it('uma data escolhida', () => {
    expect(dias({ data: '2026-12-24' }, '2026-12-19T12:00:00Z')).toEqual([
      '2026-12-24T03:00:00.000Z',
      '2026-12-25T03:00:00.000Z',
    ]);
  });

  it.each(['2026-02-30', 'ontem', ''])('a data %j não existe', (data) => {
    expect(() => intervaloDo({ data }, AGORA)).toThrow(
      expect.objectContaining({ codigo: 'HORARIO_INVALIDO' }),
    );
  });
});
