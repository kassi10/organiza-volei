import type { NovaPartida, PartidaDaApi } from '@voleka/contratos';
import { randomUUID } from 'node:crypto';
import { dadosDaPartida } from '../fakes/partida-de-teste.js';
import { type AppDeTeste, iniciarAppDeTeste, type PessoaDoTeste } from './app-de-teste.js';

describe('Participação', () => {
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
    ana = await api.entrar('Ana Souza');
    bia = await api.entrar('Bia Lima');
  });

  const criada = async (mudancas: Partial<NovaPartida> = {}): Promise<PartidaDaApi> => {
    const corpo = { ...dadosDaPartida(), chave: randomUUID(), ...mudancas };
    return (await api.chamar('post', '/partidas', ana).send(corpo)).body;
  };
  const PEDIDO = { posicoes: ['central'], mensagem: 'Sou amiga do Bruno' };

  it('pede, muda a posição, cancela e pede de novo', async () => {
    const { codigo } = await criada({ publica: false });
    const rota = `/partidas/${codigo}`;

    const pediu = await api.chamar('post', `${rota}/pedido`, bia).send(PEDIDO).expect(200);
    expect(pediu.body.minha).toEqual({
      situacao: 'pendente',
      posicoes: ['central'],
      pedidoEm: '2026-12-19T12:00:00.000Z',
      lugarNaEspera: null,
    });
    expect((await api.chamar('get', rota, ana)).body).toMatchObject({
      pedidosPendentes: 1,
      minha: { situacao: 'confirmado' },
    });

    const mudou = await api
      .chamar('put', `${rota}/posicao`, bia)
      .send({ posicoes: ['levantador', 'central'] })
      .expect(200);
    expect(mudou.body.minha.posicoes).toEqual(['levantador', 'central']);

    const saiu = await api.chamar('delete', `${rota}/pedido`, bia).expect(200);
    expect(saiu.body.minha).toBeNull();
    await api.chamar('post', `${rota}/pedido`, bia).send(PEDIDO).expect(200);
  });

  it('dois toques ao mesmo tempo fazem um pedido só', async () => {
    const { codigo } = await criada();
    const pedir = () => api.chamar('post', `/partidas/${codigo}/pedido`, bia).send(PEDIDO);
    const respostas = await Promise.all([pedir(), pedir(), pedir()]);

    expect(respostas.map(({ status }) => status)).toEqual([200, 200, 200]);
    expect((await api.chamar('get', `/partidas/${codigo}`, ana)).body.pedidosPendentes).toBe(1);
  });

  it('sem login não pede, e o link errado dá 404 (RN-02)', async () => {
    const { codigo } = await criada();
    await api.chamar('post', `/partidas/${codigo}/pedido`).send(PEDIDO).expect(401);
    await api.chamar('delete', `/partidas/${codigo}/pedido`).expect(401);
    await api.chamar('put', `/partidas/${codigo}/posicao`).send(PEDIDO).expect(401);
    await api.chamar('post', '/partidas/naoexiste2/pedido', bia).send(PEDIDO).expect(404);
  });

  it.each([
    ['sem corpo', undefined],
    ['sem mensagem', { posicoes: [] }],
    ['posições que não são lista', { ...PEDIDO, posicoes: 'central' }],
    ['posição que não existe', { ...PEDIDO, posicoes: ['goleiro'] }],
  ])('pedido torto, %s: 400', async (_nome, corpo) => {
    const { codigo } = await criada();
    await api.chamar('post', `/partidas/${codigo}/pedido`, bia).send(corpo).expect(400);
  });

  it('a regra impedida vira código e mensagem', async () => {
    const { codigo } = await criada();
    const semPosicao = await api
      .chamar('post', `/partidas/${codigo}/pedido`, bia)
      .send({ ...PEDIDO, posicoes: [] })
      .expect(422);
    expect(semPosicao.body.codigo).toBe('POSICAO_INVALIDA');
    const daDona = await api
      .chamar('post', `/partidas/${codigo}/pedido`, ana)
      .send(PEDIDO)
      .expect(422);
    expect(daDona.body.codigo).toBe('VOCE_ORGANIZA');
  });

  it('a lista de jogos não diz nada sobre quem está logado', async () => {
    const { codigo } = await criada();
    await api.chamar('post', `/partidas/${codigo}/pedido`, bia).send(PEDIDO);
    const [jogo] = (await api.chamar('get', '/partidas', bia)).body;
    expect(Object.keys(jogo)).not.toContain('minha');
    expect(Object.keys(jogo)).not.toContain('pedidosPendentes');
  });
});
