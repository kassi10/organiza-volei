import { proximoLembrete, quandoAvisarDosPedidos } from './lembrete.js';

/** Hora de Chapecó, em dezembro de 2026. */
const em = (dia: number, hora: string) => new Date(`2026-12-${dia}T${hora}:00-03:00`);

describe('quandoAvisarDosPedidos (RN-63)', () => {
  const agora = em(19, '12:00');

  it.each([
    ['o primeiro pedido avisa na hora', null, agora],
    ['5 minutos depois do último aviso, espera completar 15', em(19, '11:55'), em(19, '12:10')],
    ['20 minutos depois, avisa na hora', em(19, '11:40'), agora],
  ])('%s', (_nome, ultimoAviso, esperado) => {
    expect(quandoAvisarDosPedidos(ultimoAviso, agora)).toEqual(esperado);
  });
});

describe('proximoLembrete (RN-70)', () => {
  const INICIO = em(24, '20:00');

  it.each<[string, Date[], Date | null, Date | null]>([
    ['sem pedidos, nenhum', [], null, null],
    ['12 horas depois do pedido', [em(19, '08:00')], null, em(19, '20:00')],
    ['o pedido mais antigo decide', [em(19, '10:00'), em(19, '08:00')], null, em(19, '20:00')],
    ['no máximo um por dia', [em(19, '08:00')], em(19, '20:00'), em(20, '20:00')],
    [
      'um pedido novo não fura o limite do dia',
      [em(19, '08:00'), em(19, '21:00')],
      em(19, '20:00'),
      em(20, '20:00'),
    ],
    ['o que cairia às 2h sai às 7h', [em(19, '14:00')], null, em(20, '07:00')],
    ['nas últimas 24 horas, 2 horas depois do pedido', [em(24, '10:00')], null, em(24, '12:00')],
    ['o pedido da véspera lembra ao entrar nas 24 horas', [em(23, '17:00')], null, em(23, '20:00')],
    ['no dia do jogo, o já lembrado não repete', [em(24, '08:00')], em(24, '10:00'), null],
    [
      'no dia do jogo, um pedido novo lembra de novo',
      [em(24, '08:00'), em(24, '11:00')],
      em(24, '10:00'),
      em(24, '13:00'),
    ],
    ['o que cairia depois do início não sai', [em(24, '18:30')], null, null],
    ['na hora exata do início também não', [em(24, '18:00')], null, null],
  ])('%s', (_nome, pedidos, ultimoLembrete, esperado) => {
    expect(proximoLembrete(pedidos, ultimoLembrete, INICIO)).toEqual(esperado);
  });

  it('de madrugada, vários pedidos viram um lembrete só às 7h', () => {
    const pedidos = [em(23, '23:00'), em(24, '03:00')];
    expect(proximoLembrete(pedidos, null, INICIO)).toEqual(em(24, '07:00'));
    expect(proximoLembrete(pedidos, em(24, '07:00'), INICIO)).toBeNull();
  });

  it('jogo cedo, com pedido da madrugada: não há hora para lembrar', () => {
    expect(proximoLembrete([em(24, '02:00')], null, em(24, '07:00'))).toBeNull();
  });
});
