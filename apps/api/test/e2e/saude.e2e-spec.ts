import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../../src/modulos/app.module.js';

describe('GET /saude', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /saude responde que a API está de pé', async () => {
    const resposta = await request(app.getHttpServer()).get('/saude');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ ok: true });
  });
});
