import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { tarefasAgendadas } from '../../src/adaptadores/saida/postgres/esquema/tarefas-agendadas.js';
import { EXECUTORES_DE_TAREFA } from '../../src/aplicacao/portas/executor-de-tarefa.js';
import { AppModule } from '../../src/modulos/app.module.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from '../integracao/banco-de-teste.js';

const SEGREDO = 'segredo-do-relogio-com-32-letras';

describe('POST /interno/relogio', () => {
  let teste: BancoDeTeste;
  let app: INestApplication<App>;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    process.env.DATABASE_URL = teste.url;
    process.env.RELOGIO_SEGREDO = SEGREDO;

    const modulo = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(EXECUTORES_DE_TAREFA)
      .useValue([{ tipo: 'teste', executar: async () => {} }])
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
    await teste.banco
      .atual()
      .insert(tarefasAgendadas)
      .values({ tipo: 'teste', venceEm: new Date('2026-01-01T00:00:00Z') });
  });

  async function situacoes(): Promise<string[]> {
    const tarefas = await teste.banco.atual().select().from(tarefasAgendadas);
    return tarefas.map((tarefa) => tarefa.situacao);
  }

  it('recusa chamada sem o segredo', async () => {
    const resposta = await request(app.getHttpServer()).post('/interno/relogio');

    expect(resposta.status).toBe(401);
    expect(await situacoes()).toEqual(['pendente']);
  });

  it.each(['errado', SEGREDO.toUpperCase()])(
    'recusa chamada com segredo errado (%s)',
    async (segredo) => {
      const resposta = await request(app.getHttpServer())
        .post('/interno/relogio')
        .set('X-Relogio-Segredo', segredo);

      expect(resposta.status).toBe(401);
      expect(await situacoes()).toEqual(['pendente']);
    },
  );

  it('processa as tarefas vencidas com o segredo certo', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/interno/relogio')
      .set('X-Relogio-Segredo', SEGREDO);

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ processadas: 1, falhas: 0 });
    expect(await situacoes()).toEqual(['feita']);
  });
});
