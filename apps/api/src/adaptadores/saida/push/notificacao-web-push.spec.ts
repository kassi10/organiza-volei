import { createServer, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { generateVAPIDKeys } from 'web-push';
import { inscricaoDeTeste } from '../../../../test/fakes/inscricao-de-teste.js';
import { NotificacaoWebPush, paraOServiceWorker } from './notificacao-web-push.js';

const NOTIFICACAO = {
  titulo: 'Sua vaga está confirmada',
  texto: 'Vôlei de quadra, qui 24/12 às 20h',
  rota: '/p/abcde23456',
  etiqueta: 'abcde23456-confirmado',
  validaPorSegundos: 3600,
};

describe('NotificacaoWebPush', () => {
  const { publicKey, privateKey } = generateVAPIDKeys();
  const envio = new NotificacaoWebPush({
    chaves: { publica: publicKey, privada: privateKey },
    origemDoSite: 'https://voleka.exemplo',
  });
  let servidor: Server;
  let endereco: string;
  let resposta: { status: number; cabecalhos?: Record<string, string> };
  let pedidos: { rota: string; cabecalhos: IncomingHttpHeaders; corpo: Buffer }[];

  beforeAll(async () => {
    servidor = createServer(async (pedido, saida) => {
      const partes: Buffer[] = [];
      for await (const parte of pedido) {
        partes.push(parte as Buffer);
      }
      const corpo = Buffer.concat(partes);
      pedidos.push({ rota: `${pedido.method} ${pedido.url}`, cabecalhos: pedido.headers, corpo });
      saida.writeHead(resposta.status, resposta.cabecalhos).end('o endereço secreto do aparelho');
    });
    await new Promise<void>((pronto) => servidor.listen(0, '127.0.0.1', pronto));
    endereco = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/send/segredo`;
  });

  afterAll(() => {
    servidor.close();
  });

  beforeEach(() => {
    resposta = { status: 201 };
    pedidos = [];
  });

  const enviar = () => envio.enviar({ ...inscricaoDeTeste(), endereco }, NOTIFICACAO);

  it('manda o conteúdo criptografado, com a validade', async () => {
    expect(await enviar()).toBe('entregue');

    const [{ rota, cabecalhos, corpo }] = pedidos;
    expect(rota).toBe('POST /send/segredo');
    expect(cabecalhos).toMatchObject({
      ttl: '3600',
      urgency: 'high',
      'content-encoding': 'aes128gcm',
      authorization: expect.stringMatching(/^vapid t=.+, k=.+$/),
    });
    expect(corpo.length).toBeGreaterThan(100);
    expect(corpo.toString()).not.toContain('confirmada');
  });

  it.each([404, 410])('%i quer dizer que o aparelho não existe mais', async (status) => {
    resposta = { status };
    expect(await enviar()).toBe('sumiu');
  });

  it.each([400, 403, 429, 500])('%i é erro, sem o endereço do aparelho', async (status) => {
    resposta = { status };
    await expect(enviar()).rejects.toThrow(
      new RegExp(`^O serviço de notificação respondeu ${status}$`),
    );
  });

  it('não segue para onde o serviço mandar', async () => {
    resposta = { status: 307, cabecalhos: { Location: `${endereco}/outro` } };
    await expect(enviar()).rejects.toThrow('O serviço de notificação respondeu 307');
    expect(pedidos).toHaveLength(1);
  });

  it('segue o formato do service worker do Angular, e o toque abre a página', () => {
    expect(paraOServiceWorker(NOTIFICACAO)).toEqual({
      notification: {
        title: 'Sua vaga está confirmada',
        body: 'Vôlei de quadra, qui 24/12 às 20h',
        icon: '/icons/icon-192x192.png',
        tag: 'abcde23456-confirmado',
        renotify: true,
        data: {
          onActionClick: {
            default: { operation: 'navigateLastFocusedOrOpen', url: '/p/abcde23456' },
          },
        },
      },
    });
  });
});
