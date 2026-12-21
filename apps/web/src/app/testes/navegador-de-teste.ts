export const ENDERECO = 'https://fcm.googleapis.com/fcm/send/aparelho-1';

/**
 * Um navegador que recebe notificações: o dos testes não recebe. O service worker dele está pronto,
 * mas não tomou conta da página (controller null), como acontece quando ela abre durante a
 * instalação. Para desfazer, vi.unstubAllGlobals().
 */
export class NavegadorDeTeste {
  permissao: NotificationPermission = 'default';
  /** O que a pessoa responde quando o navegador pergunta. */
  resposta: NotificationPermission = 'granted';
  perguntas = 0;
  /** A chave do servidor com que este aparelho está inscrito. */
  chave: string | null = null;
  falha: Error | null = null;

  instalar(): this {
    const permissao = { get: () => this.permissao };
    vi.stubGlobal('PushManager', class {});
    vi.stubGlobal(
      'Notification',
      Object.defineProperty({ requestPermission: () => this.perguntar() }, 'permission', permissao),
    );
    const serviceWorker = {
      controller: null,
      ready: Promise.resolve({ pushManager: this.pushManager }),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    };
    const verdadeiro = navigator;
    vi.stubGlobal(
      'navigator',
      new Proxy(verdadeiro, {
        get: (_, nome) =>
          nome === 'serviceWorker' ? serviceWorker : Reflect.get(verdadeiro, nome, verdadeiro),
        has: (_, nome) => nome === 'serviceWorker' || nome in verdadeiro,
      }),
    );
    return this;
  }

  private perguntar(): Promise<NotificationPermission> {
    this.perguntas++;
    this.permissao = this.resposta;
    return Promise.resolve(this.resposta);
  }

  private readonly pushManager = {
    subscribe: async ({ applicationServerKey }: { applicationServerKey: string }) => {
      if (this.falha) {
        throw this.falha;
      }
      if (this.chave && this.chave !== applicationServerKey) {
        throw new DOMException('outra chave', 'InvalidStateError');
      }
      this.chave = applicationServerKey;
      return this.inscricao(applicationServerKey);
    },
    getSubscription: async () => (this.chave === null ? null : this.inscricao(this.chave)),
  };

  private inscricao(chave: string) {
    return {
      toJSON: () => ({ endpoint: ENDERECO, keys: { p256dh: `p256dh-${chave}`, auth: 'auth' } }),
      unsubscribe: async () => {
        this.chave = null;
        return true;
      },
    };
  }
}

/** Um iPhone no Safari, onde o site não recebe notificações. */
export function simularIphone(versao = '18_5'): void {
  const userAgent = `Mozilla/5.0 (iPhone; CPU iPhone OS ${versao} like Mac OS X) Safari/604.1`;
  vi.stubGlobal('navigator', { userAgent, standalone: false });
}
