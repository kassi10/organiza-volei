import {
  diaEmChapeco,
  formatarDia,
  formatarHorario,
  formatarMomento,
  formatarMomentoPorExtenso,
  formatarQuando,
  instanteDe,
} from './horario';

describe('horário de Chapecó, em qualquer fuso do celular', () => {
  it('os testes rodam com o celular em outro fuso', () => {
    expect(new Date('2026-12-24T23:00:00Z').getHours()).toBe(8);
  });

  it('o dia e a hora do jogo', () => {
    expect(formatarDia('2026-12-24T23:00:00Z')).toBe('qui, 24/12');
    expect(formatarMomento('2026-12-24T23:00:00Z')).toBe('qui, 24/12, às 20h');
    expect(formatarMomento('2026-12-25T04:05:00Z')).toBe('sex, 25/12, à 1h05');
  });

  it.each([
    ['2026-12-24T23:00:00Z', 120, '20h às 22h'],
    ['2026-12-24T22:30:00Z', 90, '19h30 às 21h'],
    ['2026-12-25T02:00:00Z', 120, '23h à 1h'],
    ['2026-12-25T01:00:00Z', 120, '22h às 0h'],
    ['2026-12-24T12:05:00Z', 60, '9h05 às 10h05'],
  ])('%s por %d minutos é %s', (inicio, duracao, esperado) => {
    expect(formatarHorario(inicio, duracao)).toBe(esperado);
  });

  it('por extenso, para a mensagem do grupo', () => {
    expect(formatarMomentoPorExtenso('2026-12-24T23:00:00Z')).toBe('Quinta, 24/12, às 20h');
    expect(formatarMomentoPorExtenso('2026-12-26T12:00:00Z')).toBe('Sábado, 26/12, às 9h');
  });

  it('instanteDe lê o que a pessoa escolheu, ou devolve null', () => {
    expect(instanteDe('2026-12-24', '20:00')).toEqual(new Date('2026-12-24T23:00:00Z'));
    expect(instanteDe('', '20:00')).toBeNull();
    expect(instanteDe('2026-12-24', '')).toBeNull();
    expect(instanteDe('2026-02-30', '20:00')).toBeNull();
  });

  it('quando algo aconteceu: hoje, ou o dia', () => {
    const agora = new Date('2026-12-20T02:00:00Z'); // 23h de 19/12 em Chapecó.
    expect(formatarQuando('2026-12-19T21:02:00Z', agora)).toBe('hoje, às 18h02');
    expect(formatarQuando('2026-12-19T02:59:00Z', agora)).toBe('sex, 18/12, às 23h59');
  });

  it('o dia de hoje é o de Chapecó', () => {
    expect(diaEmChapeco(new Date('2026-12-20T02:59:00Z'))).toBe('2026-12-19');
    expect(diaEmChapeco(new Date('2026-12-20T03:00:00Z'))).toBe('2026-12-20');
  });
});
