import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request, { type Test as Chamada } from 'supertest';
import { App } from 'supertest/types.js';
import { pessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { AbrirSessao } from '../../src/aplicacao/login/abrir-sessao.js';
import { RELOGIO } from '../../src/aplicacao/portas/relogio.js';
import { AppModule } from '../../src/modulos/app.module.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { RelogioFalso } from '../fakes/relogio-falso.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from '../integracao/banco-de-teste.js';

export interface PessoaDoTeste {
  id: string;
  token: string;
}

export interface AppDeTeste {
  app: INestApplication<App>;
  teste: BancoDeTeste;
  relogio: RelogioFalso;
  /** Cria a pessoa e abre a sessão dela. */
  entrar(nome: string): Promise<PessoaDoTeste>;
  /** Uma chamada à API, com o login da pessoa, ou sem login. */
  chamar(metodo: 'get' | 'post' | 'put' | 'delete', rota: string, quem?: PessoaDoTeste): Chamada;
  parar(): Promise<void>;
}

/** A API inteira, com um Postgres só para o teste e o relógio parado. */
export async function iniciarAppDeTeste(): Promise<AppDeTeste> {
  const relogio = new RelogioFalso('2026-12-19T12:00:00Z');
  const teste = await iniciarBancoDeTeste();
  process.env.DATABASE_URL = teste.url;
  const modulo = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(RELOGIO)
    .useValue(relogio)
    .compile();
  const app: INestApplication<App> = modulo.createNestApplication();
  await app.init();

  return {
    app,
    teste,
    relogio,
    async entrar(nome) {
      const email = `${nome.split(' ')[0].toLowerCase()}@exemplo.com`;
      const [{ id }] = await teste.banco
        .atual()
        .insert(pessoas)
        .values(pessoaDeTeste({ email, nome }))
        .returning({ id: pessoas.id });
      return { id, token: await app.get(AbrirSessao).executar(id) };
    },
    chamar(metodo, rota, quem) {
      const chamada = request(app.getHttpServer())[metodo](rota);
      return quem ? chamada.set('Authorization', `Bearer ${quem.token}`) : chamada;
    },
    async parar() {
      await app.close();
      await teste.parar();
    },
  };
}
