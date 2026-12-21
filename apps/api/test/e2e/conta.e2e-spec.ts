import { Controller, Get, type INestApplication, Module, Post, UseGuards } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { RootGuard } from '../../src/adaptadores/entrada/http/root.guard.js';
import { SessaoGuard } from '../../src/adaptadores/entrada/http/sessao.guard.js';
import { BancoPostgres } from '../../src/adaptadores/saida/postgres/banco-postgres.js';
import { pessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { AbrirSessao } from '../../src/aplicacao/login/abrir-sessao.js';
import { AppModule } from '../../src/modulos/app.module.js';
import { ContaModule } from '../../src/modulos/conta.module.js';
import { ErroDeRegra } from '../../src/dominio/comum/erro-de-regra.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from '../integracao/banco-de-teste.js';

/** Rotas que só existem neste teste. */
@Controller('teste')
class RotasDeTeste {
  constructor(private readonly banco: BancoPostgres) {}

  @Get('so-root')
  @UseGuards(SessaoGuard, RootGuard)
  soRoot(): { ok: true } {
    return { ok: true };
  }

  @Get('so-root-sem-sessao')
  @UseGuards(RootGuard)
  soRootSemSessao(): { ok: true } {
    return { ok: true };
  }

  @Get('limite')
  limite(): void {
    throw new ErroDeRegra('AGUARDE_PARA_REENVIAR');
  }

  @Post('quebra')
  async quebra(): Promise<void> {
    const semNome = pessoaDeTeste({ nome: null as unknown as string });
    await this.banco.atual().insert(pessoas).values(semNome);
  }
}

@Module({ imports: [ContaModule], controllers: [RotasDeTeste] })
class ModuloDeTeste {}

describe('Conta', () => {
  let teste: BancoDeTeste;
  let app: INestApplication<App>;

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    process.env.DATABASE_URL = teste.url;
    process.env.EMAILS_ROOT = 'dono@exemplo.com';

    const modulo = await Test.createTestingModule({
      imports: [AppModule, ModuloDeTeste],
    }).compile();
    app = modulo.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await teste?.parar();
  });

  beforeEach(async () => {
    await teste.limpar();
  });

  async function entrar(email: string): Promise<string> {
    const [{ id }] = await teste.banco
      .atual()
      .insert(pessoas)
      .values(pessoaDeTeste({ email }))
      .returning({ id: pessoas.id });
    return app.get(AbrirSessao).executar(id);
  }

  const chamar = (rota: string, token?: string) => {
    const chamada = request(app.getHttpServer()).get(rota);
    return token === undefined ? chamada : chamada.set('Authorization', `Bearer ${token}`);
  };

  describe('GET /eu', () => {
    it.each([undefined, '', 'errado'])('com o token %j, responde 401', async (token) => {
      expect((await chamar('/eu', token)).status).toBe(401);
    });

    it('devolve os dados de quem está logado', async () => {
      const resposta = await chamar('/eu', await entrar('ana@exemplo.com'));

      expect(resposta.status).toBe(200);
      expect(resposta.body).toEqual({
        id: expect.any(String),
        nome: 'Ana Souza',
        email: 'ana@exemplo.com',
        telefone: '+5549999999999',
        dataDeNascimento: '1995-05-10',
        alturaCm: 178,
        root: false,
      });
    });

    it('diz quando a pessoa é root (RN-119)', async () => {
      const resposta = await chamar('/eu', await entrar('dono@exemplo.com'));

      expect(resposta.body).toMatchObject({ email: 'dono@exemplo.com', root: true });
    });
  });

  describe('RootGuard', () => {
    it('deixa passar só o root', async () => {
      expect((await chamar('/teste/so-root')).status).toBe(401);
      expect((await chamar('/teste/so-root', await entrar('ana@exemplo.com'))).status).toBe(403);
      expect((await chamar('/teste/so-root', await entrar('dono@exemplo.com'))).status).toBe(200);
    });

    it('recusa todos se alguém esquecer o SessaoGuard na rota', async () => {
      const token = await entrar('dono@exemplo.com');

      expect((await chamar('/teste/so-root-sem-sessao', token)).status).toBe(401);
    });
  });

  describe('POST /sair', () => {
    const sair = (token: string) =>
      request(app.getHttpServer()).post('/sair').set('Authorization', `Bearer ${token}`);

    it('encerra a sessão', async () => {
      const token = await entrar('ana@exemplo.com');

      expect((await sair(token)).status).toBe(204);
      expect((await chamar('/eu', token)).status).toBe(401);
    });

    it('com a sessão já encerrada, responde igual', async () => {
      expect((await sair('errado')).status).toBe(204);
    });
  });

  describe('erros', () => {
    it('uma regra vira código, mensagem e o HTTP da tabela', async () => {
      const resposta = await chamar('/teste/limite');

      expect(resposta.status).toBe(429);
      expect(resposta.body).toEqual({
        codigo: 'AGUARDE_PARA_REENVIAR',
        mensagem: 'Espere um minuto para pedir outro código.',
      });
    });

    it('erro inesperado responde 500 sem detalhes, e o registro não tem o e-mail', async () => {
      const registro: string[] = [];
      const anotar = (texto: unknown) => registro.push(String(texto)) > 0;
      const espioes = [
        vi.spyOn(process.stdout, 'write').mockImplementation(anotar),
        vi.spyOn(process.stderr, 'write').mockImplementation(anotar),
      ];

      const resposta = await request(app.getHttpServer()).post('/teste/quebra');
      espioes.forEach((espiao) => espiao.mockRestore());

      expect(resposta.status).toBe(500);
      expect(resposta.body).toEqual({ statusCode: 500, message: 'Internal server error' });
      expect(registro.join('')).toContain('23502');
      expect(registro.join('')).not.toContain('ana@exemplo.com');
    });
  });
});
