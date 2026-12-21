import { instanteEmChapeco } from './instante-em-chapeco.js';

describe('instanteEmChapeco', () => {
  it.each([
    ['2026-12-24', '20:00', '2026-12-24T23:00:00.000Z'],
    ['2026-12-24', '23:30', '2026-12-25T02:30:00.000Z'],
    ['2026-12-31', '21:00', '2027-01-01T00:00:00.000Z'],
    ['2028-02-29', '00:00', '2028-02-29T03:00:00.000Z'],
  ])('%s às %s', (data, hora, instante) => {
    expect(instanteEmChapeco(data, hora)?.toISOString()).toBe(instante);
  });

  it('segue o horário de verão, se ele existir no dia', () => {
    expect(instanteEmChapeco('2018-12-01', '20:00')?.toISOString()).toBe(
      '2018-12-01T22:00:00.000Z',
    );
  });

  it.each([
    ['2026-02-30', '20:00'],
    ['0000-01-01', '00:00'],
    ['2026-13-01', '20:00'],
    ['24/12/2026', '20:00'],
    ['', '20:00'],
    ['2026-12-24', '24:00'],
    ['2026-12-24', '20:60'],
    ['2026-12-24', '8h'],
    ['2026-12-24', ''],
  ])('não entende %j às %j', (data, hora) => {
    expect(instanteEmChapeco(data, hora)).toBeNull();
  });
});
