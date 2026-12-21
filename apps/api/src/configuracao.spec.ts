import { carregarConfiguracao } from './configuracao.js';

const obrigatorias = {
  DATABASE_URL: 'postgres://voleka:voleka@localhost:5432/voleka',
  RELOGIO_SEGREDO: 's'.repeat(32),
  ORIGEM_DO_SITE: 'https://voleka.pages.dev',
  LOGIN_SEGREDO: 'l'.repeat(32),
  GOOGLE_CLIENT_ID: 'voleka.apps.googleusercontent.com',
  MAILPIT_URL: 'http://localhost:8025',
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
      clienteDoGoogle: 'voleka.apps.googleusercontent.com',
      email: { servico: 'mailpit', endereco: 'http://localhost:8025' },
      chavesDeNotificacao: null,
    });
  });

  it('usa a porta 3000 e monitor nulo quando não informados', () => {
    const configuracao = carregarConfiguracao({ ...obrigatorias, HEALTHCHECKS_URL: '' });

    expect(configuracao.porta).toBe(3000);
    expect(configuracao.urlDoMonitor).toBeNull();
  });

  it.each(['DATABASE_URL', 'GOOGLE_CLIENT_ID'])('recusa sem %s', (nome) => {
    expect(() => carregarConfiguracao({ ...obrigatorias, [nome]: undefined })).toThrow(
      `Configuração inválida: ${nome} ausente`,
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

  describe('chaves das notificações', () => {
    const VAPID_PUBLICA = `B${'p'.repeat(86)}`;
    const VAPID_PRIVADA = 's'.repeat(43);
    const carregar = (env: NodeJS.ProcessEnv) => carregarConfiguracao({ ...obrigatorias, ...env });

    it('lê as duas', () => {
      expect(carregar({ VAPID_PUBLICA, VAPID_PRIVADA }).chavesDeNotificacao).toEqual({
        publica: VAPID_PUBLICA,
        privada: VAPID_PRIVADA,
      });
    });

    it('vazias, a API sobe sem notificação', () => {
      expect(carregar({ VAPID_PUBLICA: '', VAPID_PRIVADA: '' }).chavesDeNotificacao).toBeNull();
    });

    it('com só uma, a API não sobe', () => {
      expect(() => carregar({ VAPID_PUBLICA })).toThrow(
        'Configuração inválida: VAPID_PRIVADA ausente',
      );
      expect(() => carregar({ VAPID_PRIVADA })).toThrow(
        'Configuração inválida: VAPID_PUBLICA ausente',
      );
    });

    it('trocadas ou cortadas, a API não sobe, e o erro não mostra a chave', () => {
      const trocadas = () =>
        carregar({ VAPID_PUBLICA: VAPID_PRIVADA, VAPID_PRIVADA: VAPID_PUBLICA });
      expect(trocadas).toThrow(/^Configuração inválida: VAPID_PUBLICA não é uma chave$/);
      expect(() => carregar({ VAPID_PUBLICA, VAPID_PRIVADA: 'curta' })).toThrow(
        /^Configuração inválida: VAPID_PRIVADA não é uma chave$/,
      );
    });
  });

  describe('envio de e-mail', () => {
    const semMailpit = { ...obrigatorias, MAILPIT_URL: undefined };

    it('com a chave, usa o Brevo, mesmo que o Mailpit também esteja configurado', () => {
      const { email } = carregarConfiguracao({
        ...obrigatorias,
        BREVO_CHAVE: 'chave',
        EMAIL_REMETENTE: 'voleka@exemplo.com',
      });

      expect(email).toEqual({
        servico: 'brevo',
        chave: 'chave',
        remetente: 'voleka@exemplo.com',
      });
    });

    it('recusa o Brevo sem remetente', () => {
      expect(() => carregarConfiguracao({ ...semMailpit, BREVO_CHAVE: 'chave' })).toThrow(
        'Configuração inválida: EMAIL_REMETENTE ausente',
      );
    });

    // O Brevo recusa o remetente com espaço no fim, mas só quando alguém pede o código.
    it.each([
      'voleka@exemplo.com ',
      ' voleka@exemplo.com',
      'Voleka <voleka@exemplo.com>',
      '"voleka@exemplo.com"',
      'voleka',
    ])('recusa o remetente "%s", que não é só o e-mail', (remetente) => {
      expect(() =>
        carregarConfiguracao({ ...semMailpit, BREVO_CHAVE: 'chave', EMAIL_REMETENTE: remetente }),
      ).toThrow(
        /^Configuração inválida: EMAIL_REMETENTE precisa ser só o e-mail, sem espaço, aspas ou nome$/,
      );
    });

    it('recusa ficar sem nenhum dos dois', () => {
      expect(() => carregarConfiguracao(semMailpit)).toThrow(
        'Configuração inválida: BREVO_CHAVE ausente',
      );
    });
  });
});
