import { randomUUID } from 'node:crypto';
import { inscricoesDeAviso } from '../../src/adaptadores/saida/postgres/esquema/inscricoes-de-aviso.js';
import { inscricaoDeTeste } from '../fakes/inscricao-de-teste.js';
import { dadosDaPartida } from '../fakes/partida-de-teste.js';
import { type AppDeTeste, iniciarAppDeTeste, type PessoaDoTeste } from './app-de-teste.js';

const ROTA = '/avisos/inscricao';

describe('Avisos pelo navegador', () => {
  let api: AppDeTeste;
  let ana: PessoaDoTeste;
  let bia: PessoaDoTeste;

  beforeAll(async () => {
    api = await iniciarAppDeTeste();
  });

  afterAll(async () => {
    await api?.parar();
  });

  beforeEach(async () => {
    await api.teste.limpar();
    api.relogio.definir('2026-12-19T12:00:00Z');
    api.notificacoes.enviadas = [];
    ana = await api.entrar('Ana Souza');
    bia = await api.entrar('Bia Lima');
  });

  const donos = async () =>
    (await api.teste.banco.atual().select().from(inscricoesDeAviso)).map(
      ({ pessoaId }) => pessoaId,
    );

  it('dá a chave pública do servidor, sem login, e nunca a privada', async () => {
    const { body } = await api.chamar('get', '/avisos/chave').expect(200);
    expect(body).toEqual({ chave: process.env.VAPID_PUBLICA });
  });

  it('inscrever e apagar pedem login, e cada pessoa só apaga o seu aparelho', async () => {
    const inscricao = inscricaoDeTeste();
    await api.chamar('post', ROTA).send(inscricao).expect(401);
    await api.chamar('delete', ROTA).send(inscricao).expect(401);

    await api.chamar('post', ROTA, ana).send(inscricao).expect(204);
    await api.chamar('delete', ROTA, bia).send({ endereco: inscricao.endereco }).expect(204);
    expect(await donos()).toEqual([ana.id]);
    await api.chamar('post', ROTA, bia).send(inscricao).expect(204);
    expect(await donos()).toEqual([bia.id]);
    await api.chamar('delete', ROTA, bia).send({ endereco: inscricao.endereco }).expect(204);
    expect(await donos()).toEqual([]);
  });

  it.each([
    ['endereco', 'https://exemplo.com/abc'],
    ['endereco', 5],
    ['p256dh', 'curta'],
    ['p256dh', undefined],
    ['auth', `${'a'.repeat(21)}+`],
  ])('recusa %s errado (%s), sem repetir o valor', async (campo, valor) => {
    const corpo = { ...inscricaoDeTeste(), [campo]: valor };
    const { body } = await api.chamar('post', ROTA, ana).send(corpo).expect(400);
    expect(body.message).toBe(`Valor errado em: ${campo}`);
    expect(await donos()).toEqual([]);
  });

  it('quem organiza recebe o pedido em cada aparelho, e o e-mail também', async () => {
    api.emails.enviados.length = 0;
    await api.chamar('post', ROTA, ana).send(inscricaoDeTeste('celular')).expect(204);
    await api.chamar('post', ROTA, ana).send(inscricaoDeTeste('computador')).expect(204);
    const corpo = { ...dadosDaPartida(), chave: randomUUID() };
    const { codigo } = (await api.chamar('post', '/partidas', ana).send(corpo)).body;
    await api
      .chamar('post', `/partidas/${codigo}/pedido`, bia)
      .send({ posicoes: ['central'], mensagem: '' })
      .expect(200);
    await api.passarRelogio();

    const avisados = api.notificacoes.enviadas.map(({ endereco }) => endereco.split('/').at(-1));
    expect(avisados).toHaveLength(2);
    expect(new Set(avisados)).toEqual(new Set(['celular', 'computador']));
    expect(api.notificacoes.enviadas[0].notificacao).toMatchObject({
      titulo: '1 pedido esperando resposta',
      texto: 'Vôlei de quadra, qui 24/12',
      rota: `/p/${codigo}/pedidos`,
    });
    expect(api.emails.enviados).toHaveLength(1);
  });
});

describe('Avisos pelo navegador, sem as chaves no servidor', () => {
  let api: AppDeTeste;

  beforeAll(async () => {
    api = await iniciarAppDeTeste({ comNotificacoes: false });
  });

  afterAll(async () => {
    await api?.parar();
  });

  it('a chave é null, e não há como inscrever', async () => {
    const ana = await api.entrar('Ana Souza');
    const { body } = await api.chamar('get', '/avisos/chave').expect(200);
    expect(body).toEqual({ chave: null });
    await api.chamar('post', ROTA, ana).send(inscricaoDeTeste()).expect(404);
  });
});
