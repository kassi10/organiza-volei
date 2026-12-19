import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { EmailBrevo } from './email-brevo.js';
import { EmailMailpit } from './email-mailpit.js';

const EMAIL = {
  para: 'ana@exemplo.com',
  assunto: '123456 é o seu código do Voleka',
  texto: 'Código: 123456',
  html: '<p>Código: 123456</p>',
};

describe('Envio de e-mail', () => {
  let servidor: Server;
  let endereco: string;
  let resposta = { status: 201, corpo: {} };
  let pedidos: { rota: string; chave: string | undefined; corpo: unknown }[] = [];

  beforeAll(async () => {
    servidor = createServer(async (pedido, saida) => {
      const partes: Buffer[] = [];
      for await (const parte of pedido) {
        partes.push(parte as Buffer);
      }
      pedidos.push({
        rota: `${pedido.method} ${pedido.url}`,
        chave: pedido.headers['api-key'] as string | undefined,
        corpo: JSON.parse(Buffer.concat(partes).toString()),
      });
      saida.writeHead(resposta.status).end(JSON.stringify(resposta.corpo));
    });
    await new Promise<void>((pronto) => servidor.listen(0, '127.0.0.1', pronto));
    endereco = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  });

  afterAll(() => {
    servidor.close();
  });

  beforeEach(() => {
    resposta = { status: 201, corpo: {} };
    pedidos = [];
  });

  describe('EmailBrevo', () => {
    const brevo = () =>
      new EmailBrevo({ chave: 'chave-secreta', remetente: 'voleka@exemplo.com', endereco });

    it('manda o e-mail no formato do Brevo', async () => {
      await brevo().enviar(EMAIL);

      expect(pedidos).toEqual([
        {
          rota: 'POST /v3/smtp/email',
          chave: 'chave-secreta',
          corpo: {
            sender: { name: 'Voleka', email: 'voleka@exemplo.com' },
            to: [{ email: 'ana@exemplo.com' }],
            subject: EMAIL.assunto,
            htmlContent: EMAIL.html,
            textContent: EMAIL.texto,
          },
        },
      ]);
    });

    it('quando o Brevo recusa, o erro diz o motivo sem dados da pessoa nem a chave', async () => {
      resposta = {
        status: 400,
        corpo: { code: 'invalid_parameter', message: 'ana@exemplo.com is not valid' },
      };

      await expect(brevo().enviar(EMAIL)).rejects.toThrow(
        /^O Brevo respondeu 400 \(invalid_parameter\)$/,
      );
    });

    it('quando a resposta não é do Brevo, o erro traz só o número', async () => {
      resposta = { status: 502, corpo: 'ana@exemplo.com' };

      await expect(brevo().enviar(EMAIL)).rejects.toThrow(/^O Brevo respondeu 502 \(sem código\)$/);
    });
  });

  it('EmailMailpit manda o e-mail para o Mailpit do computador', async () => {
    resposta = { status: 200, corpo: { ID: '1' } };

    await new EmailMailpit(endereco).enviar(EMAIL);

    expect(pedidos).toEqual([
      {
        rota: 'POST /api/v1/send',
        chave: undefined,
        corpo: {
          From: { Name: 'Voleka', Email: 'voleka@localhost' },
          To: [{ Email: 'ana@exemplo.com' }],
          Subject: EMAIL.assunto,
          HTML: EMAIL.html,
          Text: EMAIL.texto,
        },
      },
    ]);
  });
});
