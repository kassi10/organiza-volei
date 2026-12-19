import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request, { type Test as Chamada } from 'supertest';
import { App } from 'supertest/types.js';
import { generateVAPIDKeys } from 'web-push';
import { pessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { AbrirSessao } from '../../src/aplicacao/login/abrir-sessao.js';
import { ENVIO_DE_EMAIL } from '../../src/aplicacao/portas/envio-de-email.js';
import { ENVIO_DE_NOTIFICACAO } from '../../src/aplicacao/portas/envio-de-notificacao.js';
import { RELOGIO } from '../../src/aplicacao/portas/relogio.js';
import {
  ProcessarRelogio,
  type ResultadoDoRelogio,
} from '../../src/aplicacao/relogio/processar-relogio.js';
import { AppModule } from '../../src/modulos/app.module.js';
import { EmailFalso } from '../fakes/email-falso.js';
import { NotificacoesFalsas } from '../fakes/notificacoes-falsas.js';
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
  emails: EmailFalso;
  notificacoes: NotificacoesFalsas;
  /** Roda o que venceu, como o banco manda a cada minuto. */
  passarRelogio(): Promise<ResultadoDoRelogio>;
  /** Cria a pessoa e abre a sessão dela. */
  entrar(nome: string): Promise<PessoaDoTeste>;
  /** Uma chamada à API, com o login da pessoa, ou sem login. */
  chamar(metodo: 'get' | 'post' | 'put' | 'delete', rota: string, quem?: PessoaDoTeste): Chamada;
  parar(): Promise<void>;
}

/** A API inteira, com um Postgres só para o teste e o relógio parado. */
export async function iniciarAppDeTeste({ comNotificacoes = true } = {}): Promise<AppDeTeste> {
  const relogio = new RelogioFalso('2026-12-19T12:00:00Z');
  const emails = new EmailFalso();
  const notificacoes = new NotificacoesFalsas();
  const chaves = comNotificacoes ? generateVAPIDKeys() : { publicKey: '', privateKey: '' };
  process.env.VAPID_PUBLICA = chaves.publicKey;
  process.env.VAPID_PRIVADA = chaves.privateKey;
  const teste = await iniciarBancoDeTeste();
  process.env.DATABASE_URL = teste.url;
  const modulo = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(RELOGIO)
    .useValue(relogio)
    .overrideProvider(ENVIO_DE_EMAIL)
    .useValue(emails)
    .overrideProvider(ENVIO_DE_NOTIFICACAO)
    .useValue(notificacoes)
    .compile();
  const app: INestApplication<App> = modulo.createNestApplication();
  await app.init();

  return {
    app,
    teste,
    relogio,
    emails,
    notificacoes,
    passarRelogio: () => app.get(ProcessarRelogio).executar(),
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
