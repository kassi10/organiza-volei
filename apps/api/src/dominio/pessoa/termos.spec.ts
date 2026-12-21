import { conferirTermos, VERSAO_DOS_TERMOS } from './termos.js';

describe('conferirTermos (RN-07)', () => {
  it('aceita a versão atual', () => {
    expect(VERSAO_DOS_TERMOS).toBe('teste-2026-12');
    expect(() => conferirTermos('teste-2026-12')).not.toThrow();
  });

  it('recusa o aceite de outra versão', () => {
    expect(() => conferirTermos('antiga')).toThrow(
      expect.objectContaining({ codigo: 'TERMOS_MUDARAM' }),
    );
  });
});
