import { carregarConfiguracao } from './configuracao.js';

const obrigatorias = {
  DATABASE_URL: 'postgres://voleka:voleka@localhost:5432/voleka',
  RELOGIO_SEGREDO: 's'.repeat(32),
  ORIGEM_DO_SITE: 'https://voleka.pages.dev',
  LOGIN_SEGREDO: 'l'.repeat(32),
};

describe('carregarConfiguracao', () => {
  it('lê todas as variáveis', () => {
    const configuracao = carregarConfiguracao({
      ...obrigatorias,
      HEALTHCHECKS_URL: 'https://hc-ping.com/exemplo',
      PORT: '8080',
      EMAILS_ROOT: 'dono@exemplo.com',
    });

    expect(configuracao).toEqual({
      urlDoBanco: 'postgres://voleka:voleka@localhost:5432/voleka',
      segredoDoRelogio: 's'.repeat(32),
      urlDoMonitor: 'https://hc-ping.com/exemplo',
      porta: 8080,
      origemDoSite: 'https://voleka.pages.dev',
      segredoDoLogin: 'l'.repeat(32),
      emailsRoot: ['dono@exemplo.com'],
    });
  });

  it('usa a porta 3000 e monitor nulo quando não informados', () => {
    const configuracao = carregarConfiguracao({ ...obrigatorias, HEALTHCHECKS_URL: '' });

    expect(configuracao.porta).toBe(3000);
    expect(configuracao.urlDoMonitor).toBeNull();
  });

  it('recusa sem DATABASE_URL', () => {
    expect(() => carregarConfiguracao({ ...obrigatorias, DATABASE_URL: undefined })).toThrow(
      'Configuração inválida: DATABASE_URL ausente',
    );
  });

  it.each(['RELOGIO_SEGREDO', 'LOGIN_SEGREDO'])('recusa %s curto', (nome) => {
    expect(() => carregarConfiguracao({ ...obrigatorias, [nome]: 's'.repeat(31) })).toThrow(
      `Configuração inválida: ${nome} precisa ter pelo menos 32 caracteres`,
    );
  });

  it('lê os e-mails do root sem espaços e em minúsculas', () => {
    const { emailsRoot } = carregarConfiguracao({
      ...obrigatorias,
      EMAILS_ROOT: ' Dono@Exemplo.com , ',
    });

    expect(emailsRoot).toEqual(['dono@exemplo.com']);
  });

  it('sem EMAILS_ROOT, não há root', () => {
    expect(carregarConfiguracao(obrigatorias).emailsRoot).toEqual([]);
  });
});
