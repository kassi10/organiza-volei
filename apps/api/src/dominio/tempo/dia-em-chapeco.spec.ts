import { diaEmChapeco } from './dia-em-chapeco.js';

describe('diaEmChapeco', () => {
  it('vira o dia à meia-noite de Chapecó, e não à do servidor', () => {
    expect(diaEmChapeco(new Date('2026-12-20T02:59:00Z'))).toBe('2026-12-19');
    expect(diaEmChapeco(new Date('2026-12-20T03:00:00Z'))).toBe('2026-12-20');
  });
});
