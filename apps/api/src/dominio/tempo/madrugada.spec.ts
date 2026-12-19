import { foraDaMadrugada } from './madrugada.js';

describe('foraDaMadrugada (das 23h às 7h, em Chapecó)', () => {
  it.each([
    ['22h59 fica', '2026-12-20T01:59:00Z', '2026-12-20T01:59:00Z'],
    ['23h vai para as 7h do dia seguinte', '2026-12-20T02:00:00Z', '2026-12-20T10:00:00Z'],
    ['meia-noite vai para as 7h do mesmo dia', '2026-12-20T03:00:00Z', '2026-12-20T10:00:00Z'],
    ['6h59 vai para as 7h do mesmo dia', '2026-12-20T09:59:59Z', '2026-12-20T10:00:00Z'],
    ['7h fica', '2026-12-20T10:00:00Z', '2026-12-20T10:00:00Z'],
    ['23h30 do último dia do ano', '2027-01-01T02:30:00Z', '2027-01-01T10:00:00Z'],
  ])('%s', (_nome, instante, esperado) => {
    expect(foraDaMadrugada(new Date(instante))).toEqual(new Date(esperado));
  });
});
