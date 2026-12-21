import { noMesmoHorario } from './horario.js';

const jogo = (inicio: string, duracaoMin = 120) => ({ inicio: new Date(inicio), duracaoMin });
// Quinta, 24/12/2026, das 20h às 22h em Chapecó
const ESTE = jogo('2026-12-24T23:00:00Z');

describe('noMesmoHorario (RN-37 e D-113)', () => {
  it.each([
    ['o mesmo horário', ESTE],
    ['1 minuto no fim', jogo('2026-12-25T00:59:00Z')],
    ['1 minuto no começo', jogo('2026-12-24T22:00:00Z', 61)],
    ['dentro deste', jogo('2026-12-24T23:30:00Z', 30)],
    ['em volta deste', jogo('2026-12-24T22:00:00Z', 480)],
    ['passa da meia-noite', jogo('2026-12-24T20:00:00Z', 480)],
  ])('se sobrepõem: %s', (_nome, outro) => {
    expect(noMesmoHorario(ESTE, outro)).toBe(true);
    expect(noMesmoHorario(outro, ESTE)).toBe(true);
  });

  it.each([
    ['termina quando este começa', jogo('2026-12-24T21:00:00Z')],
    ['começa quando este termina', jogo('2026-12-25T01:00:00Z')],
    ['na mesma hora do dia seguinte', jogo('2026-12-25T23:00:00Z')],
  ])('não se sobrepõem: %s', (_nome, outro) => {
    expect(noMesmoHorario(ESTE, outro)).toBe(false);
    expect(noMesmoHorario(outro, ESTE)).toBe(false);
  });
});
