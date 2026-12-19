import { generateRequestDetails } from 'web-push';
import type {
  EnvioDeNotificacao,
  Notificacao,
} from '../../../aplicacao/portas/envio-de-notificacao.js';
import type { Inscricao } from '../../../aplicacao/portas/inscricoes.js';

const TEMPO_LIMITE_MS = 10_000;

interface Opcoes {
  chaves: { publica: string; privada: string } | null;
  origemDoSite: string;
}

/** Web Push: o conteúdo vai criptografado, e só o aparelho consegue ler. */
export class NotificacaoWebPush implements EnvioDeNotificacao {
  constructor(private readonly opcoes: Opcoes) {}

  async enviar(
    { endereco, p256dh, auth }: Inscricao,
    notificacao: Notificacao,
  ): Promise<'entregue' | 'sumiu'> {
    const { chaves, origemDoSite } = this.opcoes;
    if (!chaves) {
      throw new Error('As chaves das notificações saíram da configuração');
    }
    const { method, headers, body } = generateRequestDetails(
      { endpoint: endereco, keys: { p256dh, auth } },
      JSON.stringify(paraOServiceWorker(notificacao)),
      {
        vapidDetails: {
          // Quem o serviço procura se houver problema. Tem de ser https, até no computador local.
          subject: origemDoSite.replace(/^http:/, 'https:'),
          publicKey: chaves.publica,
          privateKey: chaves.privada,
        },
        TTL: notificacao.validaPorSegundos,
        // As de urgência normal esperam o celular parado acordar.
        urgency: 'high',
      },
    );
    const resposta = await fetch(endereco, {
      method,
      headers: Object.fromEntries(
        Object.entries(headers).map(([nome, valor]) => [nome, String(valor)]),
      ),
      body: new Uint8Array(body),
      // O endereço foi conferido na inscrição. Seguir um desvio levaria a outro.
      redirect: 'manual',
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    });
    await resposta.body?.cancel();
    if (resposta.status === 404 || resposta.status === 410) {
      return 'sumiu';
    }
    if (!resposta.ok) {
      throw new Error(`O serviço de notificação respondeu ${resposta.status}`);
    }
    return 'entregue';
  }
}

/** O service worker do Angular mostra a notificação e trata o toque, se vier neste formato. */
export function paraOServiceWorker({ titulo, texto, rota, etiqueta }: Notificacao) {
  return {
    notification: {
      title: titulo,
      body: texto,
      icon: '/icons/icon-192x192.png',
      tag: etiqueta,
      renotify: true,
      data: {
        onActionClick: { default: { operation: 'navigateLastFocusedOrOpen', url: rota } },
      },
    },
  };
}
