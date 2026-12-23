import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NovaPartida, PartidaDaApi } from '@voleka/contratos';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { participacoes } from '../../src/adaptadores/saida/postgres/esquema/participacoes.js';
import { partidas } from '../../src/adaptadores/saida/postgres/esquema/partidas.js';
import { pessoas } from '../../src/adaptadores/saida/postgres/esquema/pessoas.js';
import { AbrirSessao } from '../../src/aplicacao/login/abrir-sessao.js';
import { RELOGIO } from '../../src/aplicacao/portas/relogio.js';
import { AppModule } from '../../src/modulos/app.module.js';
import { dadosDaPartida } from '../fakes/partida-de-teste.js';
import { pessoaDeTeste } from '../fakes/pessoa-de-teste.js';
import { RelogioFalso } from '../fakes/relogio-falso.js';
import { type BancoDeTeste, iniciarBancoDeTeste } from '../integracao/banco-de-teste.js';

describe('Partida', () => {
  const relogio = new RelogioFalso('2026-12-19T12:00:00Z');
  let teste: BancoDeTeste;
  let app: INestApplication<App>;
  let ana: { id: string; token: string };
  let bia: { id: string; token: string };

  beforeAll(async () => {
    teste = await iniciarBancoDeTeste();
    process.env.DATABASE_URL = teste.url;
    const modulo = await Test.createTestingModule({ imports: [AppModule] })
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
    ana = await entrar('ana@exemplo.com', 'Ana Souza');
    bia = await entrar('bia@exemplo.com', 'Bia Lima');
  });

  async function entrar(email: string, nome: string): Promise<{ id: string; token: string }> {
    const [{ id }] = await teste.banco
      .atual()
      .insert(pessoas)
      .values(pessoaDeTeste({ email, nome }))
      .returning({ id: pessoas.id });
    return { id, token: await app.get(AbrirSessao).executar(id) };
  }

  const nova = (mudancas: Partial<NovaPartida> = {}): NovaPartida => ({
    ...dadosDaPartida(),
    chave: randomUUID(),
    ...mudancas,
  });
  const criar = (corpo: object, token = ana.token) =>
    request(app.getHttpServer())
      .post('/partidas')
      .set('Authorization', `Bearer ${token}`)
      .send(corpo);
  const ver = (rota: string, token?: string) => {
    const chamada = request(app.getHttpServer()).get(rota);
    return token === undefined ? chamada : chamada.set('Authorization', `Bearer ${token}`);
  };
  const criada = async (mudancas: Partial<NovaPartida> = {}) =>
    (await criar(nova(mudancas))).body as PartidaDaApi;

  describe('POST /partidas', () => {
    it('sem login não cria (RN-02)', async () => {
      expect((await request(app.getHttpServer()).post('/partidas').send(nova())).status).toBe(401);
      expect(await teste.banco.atual().select().from(partidas)).toEqual([]);
    });

    it('com login cria, e a resposta traz tudo o que o organizador vê', async () => {
      const resposta = await criar(nova());

      expect(resposta.status).toBe(201);
      expect(resposta.body).toEqual({
        codigo: expect.stringMatching(/^[a-z2-9]{10}$/),
        modalidade: 'quadra',
        categoria: 'misto',
        nivel: { de: 'intermediario', ate: 'avancado' },
        formato: '6x6',
        jeitoDeJogar: 'posicoes',
        bloqueioContaToque: false,
        usaLibero: false,
        outrasRegras: '3 sets de 25',
        inicio: '2026-12-24T23:00:00.000Z',
        duracaoMin: 120,
        local: { quadra: 'Arena Exemplo', endereco: 'Rua Exemplo, 123' },
        vagas: 12,
        minimo: 10,
        quantosConfirmados: 1,
        vagasRestantes: 11,
        faltamParaOMinimo: 9,
        situacao: 'aberta',
        prazoParaFechar: '2026-12-23T23:00:00.000Z',
        prazoParaDesistir: '2026-12-23T23:00:00.000Z',
        precoCentavos: 2000,
        publica: true,
        souAdmin: true,
        souConfirmado: true,
        organizador: 'Ana Souza',
        confirmados: [
          {
            pessoa: expect.any(String),
            nome: 'Ana Souza',
            eu: true,
            podeRemover: false,
            posicoes: ['ponteiro', 'oposto'],
          },
        ],
        fila: [],
        quemAssume: null,
        orientacoes: 'Levar água',
        minha: {
          situacao: 'confirmado',
          posicoes: ['ponteiro', 'oposto'],
          pedidoEm: null,
          lugarNaEspera: null,
          convidadoPor: null,
          conviteAte: null,
        },
        pedidosPendentes: 0,
        souOrganizador: true,
        convidados: [],
        coOrganizadores: [],
        outroJogo: null,
        vaiSairDe: [],
        comOutrosDados: false,
      });
    });

    it('depois de um envio sem resposta, avisa se os dados mudaram', async () => {
      const corpo = nova();
      const primeira = await criar(corpo);

      const igual = await criar(corpo);
      const mudada = await criar({ ...corpo, hora: '19:00' });

      expect(igual.body).toEqual(primeira.body);
      expect(mudada.body).toEqual({ ...primeira.body, comOutrosDados: true });
      expect(await teste.banco.atual().select().from(partidas)).toHaveLength(1);
    });

    it('a mesma chave duas vezes ao mesmo tempo cria uma partida só', async () => {
      const corpo = nova();

      const respostas = await Promise.all([criar(corpo), criar(corpo)]);

      expect(respostas.map(({ status }) => status)).toEqual([201, 201]);
      expect(respostas[0].body).toEqual(respostas[1].body);
      expect(await teste.banco.atual().select().from(partidas)).toHaveLength(1);
    });

    it('RN-121: pedidos ao mesmo tempo não furam o limite de 20 em 24 horas', async () => {
      const respostas = await Promise.all(
        Array.from({ length: 22 }, () => criar(nova({ organizadorJoga: false, posicoes: [] }))),
      );

      const recusadas = respostas.filter(({ status }) => status === 429);
      expect(recusadas.map(({ body }) => body.codigo)).toEqual([
        'MUITAS_PARTIDAS',
        'MUITAS_PARTIDAS',
      ]);
      expect(await teste.banco.atual().select().from(partidas)).toHaveLength(20);
    });

    it('uma regra impedida responde 422 com o código e a mensagem', async () => {
      const resposta = await criar(nova({ data: '2026-12-18' }));

      expect(resposta.status).toBe(422);
      expect(resposta.body).toEqual({
        codigo: 'HORARIO_PASSADO',
        mensagem: 'Esse horário já passou. Escolha outro.',
      });
    });

    it.each<[string, Record<string, unknown>]>([
      ['sem a chave', { chave: undefined }],
      ['chave que não é UUID', { chave: 'valor-errado' }],
      ['modalidade desconhecida', { modalidade: 'valor-errado' }],
      ['modalidade com nome interno do JavaScript', { modalidade: 'constructor' }],
      ['formato que não existe na modalidade', { formato: '2x2' }],
      ['opções que não combinam', { jeitoDeJogar: null }],
      ['categoria de outro tipo', { categoria: ['misto'] }],
      ['nível pela metade', { nivel: { de: 'avancado' } }],
      ['nível ao contrário', { nivel: { de: 'avancado', ate: 'iniciante' } }],
      ['texto de outro tipo', { outrasRegras: 5 }],
      ['número em texto', { vagas: '12' }],
      ['sim ou não em texto', { publica: 'true' }],
      ['local em texto', { local: 'valor-errado' }],
      ['local pela metade', { local: { quadra: 'Arena' } }],
      ['posição desconhecida', { posicoes: ['valor-errado'] }],
      ['posições em texto', { posicoes: 'central' }],
      ['prazo vazio', { prazoParaFechar: {} }],
      ['prazo em texto', { prazoParaDesistir: 'valor-errado' }],
    ])('%s responde 400, sem repetir o valor', async (_nome, errado) => {
      const resposta = await criar({ ...nova(), ...errado });

      expect(resposta.status).toBe(400);
      expect(resposta.text).not.toContain('valor-errado');
      expect(await teste.banco.atual().select().from(partidas)).toEqual([]);
    });

    it.each([[[]], [{}]])('o corpo %j responde 400', async (corpo) => {
      expect((await criar(corpo)).status).toBe(400);
    });
  });

  describe('GET /partidas', () => {
    it('sem login, traz os jogos públicos, do mais próximo para o mais longe (RN-02 e RN-55)', async () => {
      const depois = await criada({ data: '2026-12-26' });
      const antes = await criada({ data: '2026-12-21' });
      await criada({ publica: false });

      const resposta = await ver('/partidas');

      expect(resposta.status).toBe(200);
      expect(resposta.body.map(({ codigo }: PartidaDaApi) => codigo)).toEqual([
        antes.codigo,
        depois.codigo,
      ]);
      expect(resposta.body[0]).toMatchObject({ vagasRestantes: 11, situacao: 'aberta' });
    });

    it('não traz nome, posição nem orientação, nem para quem organiza', async () => {
      await criada();

      const { text } = await ver('/partidas', ana.token);

      expect(text).toContain('Arena Exemplo');
      expect(text).not.toMatch(
        /Ana|ponteiro|Levar água|organizador|confirmados"|orientacoes|souAdmin/,
      );
      expect(text).not.toContain(ana.id);
    });

    it('os filtros se combinam (RN-54)', async () => {
      const certa = await criada({ data: '2026-12-20', hora: '19:00' });
      await criada({ data: '2026-12-20', hora: '10:00' });
      await criada({ data: '2026-12-21', hora: '19:00' });
      const areia = {
        formato: '2x2',
        jeitoDeJogar: null,
        usaLibero: null,
        vagas: 4,
        minimo: 4,
        organizadorJoga: false,
        posicoes: [],
      } satisfies Partial<NovaPartida>;
      await criada({ ...areia, modalidade: 'areia', data: '2026-12-20', hora: '19:00' });
      const codigos = async (filtro: string) =>
        (await ver(`/partidas?${filtro}`)).body.map(({ codigo }: PartidaDaApi) => codigo);

      const resto = 'modalidade=quadra&categoria=misto&nivel=avancado&periodo=noite';
      expect(await codigos(`${resto}&dia=amanha`)).toEqual([certa.codigo]);
      expect(await codigos(`${resto}&dia=2026-12-20`)).toEqual([certa.codigo]);
      expect(await codigos(`${resto}&dia=hoje`)).toEqual([]);
      expect(await codigos('dia=7dias')).toHaveLength(4);
    });

    it.each([
      'modalidade=valor-errado',
      'modalidade=',
      'modalidade=constructor',
      'modalidade=quadra&modalidade=areia',
      'categoria=valor-errado',
      'nivel=livre',
      'dia=valor-errado',
      'dia=2026-02-30',
      'periodo=madrugada',
    ])('o filtro %s responde 400, sem repetir o valor', async (filtro) => {
      const resposta = await ver(`/partidas?${filtro}`);

      expect(resposta.status).toBe(400);
      expect(resposta.text).not.toContain('valor-errado');
    });
  });

  describe('GET /partidas/:codigo', () => {
    it('sem login, a resposta não tem nome de ninguém (RN-06)', async () => {
      const { codigo } = await criada();

      const resposta = await ver(`/partidas/${codigo}`);

      expect(resposta.status).toBe(200);
      expect(resposta.body).toMatchObject({
        quantosConfirmados: 1,
        organizador: null,
        confirmados: null,
        orientacoes: null,
      });
      expect(resposta.text).not.toContain('Ana');
      expect(resposta.text).not.toContain('Levar água');
      expect(resposta.text).not.toContain('ponteiro');
      expect(resposta.text).not.toContain(ana.id);
    });

    it('logado vê os nomes, e nunca o telefone, o e-mail ou a altura de alguém (RN-64)', async () => {
      const { codigo } = await criada();

      const resposta = await ver(`/partidas/${codigo}`, bia.token);

      expect(resposta.body).toMatchObject({
        souAdmin: false,
        organizador: 'Ana Souza',
        confirmados: [{ nome: 'Ana Souza', posicoes: ['ponteiro', 'oposto'] }],
        orientacoes: null,
      });
      expect(resposta.text).not.toMatch(/99999|@exemplo|178/);
      expect(resposta.text).not.toContain(ana.id);
    });

    it('a sessão vencida vê como quem não entrou, e o link sempre abre', async () => {
      const { codigo } = await criada({ publica: false });

      const resposta = await ver(`/partidas/${codigo}`, 'token-vencido');

      expect(resposta.status).toBe(200);
      expect(resposta.body).toMatchObject({ organizador: null, publica: false });
    });

    it.each(['zzzzz99999', 'nada', '%00', 'abcde%0023456'])(
      'o código %s responde 404',
      async (codigo) => {
        const resposta = await ver(`/partidas/${codigo}`);

        expect(resposta.status).toBe(404);
        expect(resposta.body.codigo).toBe('PARTIDA_NAO_ENCONTRADA');
      },
    );
  });

  describe('GET /minhas-partidas', () => {
    it('sem login responde 401', async () => {
      expect((await ver('/minhas-partidas')).status).toBe(401);
    });

    it('traz as que a pessoa organiza e as que joga', async () => {
      const { codigo } = await criada({ data: '2026-12-21' });
      await criada({ data: '2026-12-22' });
      const [{ id }] = await teste.banco.atual().select().from(partidas).orderBy(partidas.inicio);
      await teste.banco
        .atual()
        .insert(participacoes)
        .values({
          partidaId: id,
          pessoaId: bia.id,
          situacao: 'confirmado',
          posicoes: ['central'],
          desde: relogio.agora(),
        });

      const deAna = await ver('/minhas-partidas', ana.token);
      const deBia = await ver('/minhas-partidas', bia.token);

      expect(deAna.status).toBe(200);
      expect(deAna.body).toMatchObject({ proximas: [{ codigo }, {}], anteriores: [] });
      expect(deBia.body.proximas).toHaveLength(1);
      expect(deBia.body.proximas[0]).toMatchObject({ codigo, souConfirmado: true });

      relogio.definir('2026-12-22T01:00:00Z');
      expect((await ver('/minhas-partidas', bia.token)).body).toMatchObject({
        proximas: [],
        anteriores: [{ codigo, situacao: 'encerrada' }],
      });
    });
  });
});
