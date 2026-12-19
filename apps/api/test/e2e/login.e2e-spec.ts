import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { RespostaDeLogin } from '@voleka/contratos';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { pessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { tarefasAgendadas } from '../../src/adaptadores/saida/postgres/esquema/tarefas-agendadas.js';
import { ENVIO_DE_EMAIL } from '../../src/aplicacao/portas/envio-de-email.js';
import { RELOGIO } from '../../src/aplicacao/portas/relogio.js';
import { AppModule } from '../../src/modulos/app.module.js';
import { EmailFalso } from '../fakes/email-falso.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { RelogioFalso } from '../fakes/relogio-falso.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from '../integracao/banco-de-teste.js';

describe('Login', () => {
  let teste: BancoDeTeste;
  let app: INestApplication<App>;
  const email = new EmailFalso();
  const relogio = new RelogioFalso('2026-12-19T12:00:00Z');

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    process.env.DATABASE_URL = teste.url;

    const modulo = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ENVIO_DE_EMAIL)
      .useValue(email)
      .overrideProvider(RELOGIO)
      .useValue(relogio)
      .compile();
    app = modulo.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
    relogio.definir('2026-12-19T12:00:00Z');
    await teste.banco.atual().insert(pessoas).values(pessoaDeTeste());
  });

  const postar = (rota: string, corpo: object) =>
    request(app.getHttpServer()).post(rota).send(corpo);

  describe('com código por e-mail', () => {
    it('o pedido responde igual com conta e sem conta', async () => {
      const comConta = await postar('/login/codigo', { email: 'ana@exemplo.com' });
      const semConta = await postar('/login/codigo', { email: 'bia@exemplo.com' });

      expect(comConta.status).toBe(202);
      expect(semConta.status).toBe(202);
      expect(semConta.text).toBe(comConta.text);
    });

    it('quem tem conta entra e usa o token', async () => {
      await postar('/login/codigo', { email: 'ana@exemplo.com' });

      const resposta = await postar('/login/codigo/conferir', {
        email: 'ana@exemplo.com',
        codigo: email.ultimoCodigo(),
      });

      expect(resposta.status).toBe(200);
      const corpo = resposta.body as RespostaDeLogin & { situacao: 'dentro' };
      expect(corpo).toMatchObject({
        situacao: 'dentro',
        pessoa: { nome: 'Ana Souza', root: false },
      });
      const eu = await request(app.getHttpServer())
        .get('/eu')
        .set('Authorization', `Bearer ${corpo.token}`);
      expect(eu.body).toEqual(corpo.pessoa);
    });

    it('quem não tem conta recebe o token de cadastro', async () => {
      await postar('/login/codigo', { email: 'bia@exemplo.com' });

      const resposta = await postar('/login/codigo/conferir', {
        email: 'bia@exemplo.com',
        codigo: email.ultimoCodigo(),
      });

      expect(resposta.status).toBe(200);
      expect(resposta.body).toEqual({
        situacao: 'cadastro',
        tokenDeCadastro: expect.any(String),
        nomeSugerido: null,
      });
    });

    it('pedir de novo antes de um minuto responde 429', async () => {
      await postar('/login/codigo', { email: 'ana@exemplo.com' });

      const resposta = await postar('/login/codigo', { email: 'ana@exemplo.com' });

      expect(resposta.status).toBe(429);
      expect(resposta.body).toMatchObject({ codigo: 'AGUARDE_PARA_REENVIAR' });
    });

    it.each([
      ['/login/codigo', {}],
      ['/login/codigo', { email: 1 }],
      ['/login/codigo', { email: ['ana@exemplo.com'] }],
      ['/login/codigo/conferir', { email: 'ana@exemplo.com' }],
      ['/login/codigo/conferir', { email: 'ana@exemplo.com', codigo: 123456 }],
    ])('%s recusa o corpo %j com 400', async (rota, corpo) => {
      expect((await postar(rota, corpo)).status).toBe(400);
    });

    it('sem corpo, responde 400', async () => {
      const resposta = await request(app.getHttpServer()).post('/login/codigo');

      expect(resposta.status).toBe(400);
    });

    it('o relógio esquece o código depois de 24 horas', async () => {
      await postar('/login/codigo', { email: 'ana@exemplo.com' });
      relogio.definir('2026-12-20T12:00:00Z');

      const resposta = await request(app.getHttpServer())
        .post('/interno/relogio')
        .set('X-Relogio-Segredo', process.env.RELOGIO_SEGREDO!);

      expect(resposta.body).toEqual({ processadas: 1, falhas: 0 });
      const tarefas = await teste.banco.atual().select().from(tarefasAgendadas);
      expect(tarefas.map(({ situacao }) => situacao)).toEqual(['feita']);
    });
  });
});
