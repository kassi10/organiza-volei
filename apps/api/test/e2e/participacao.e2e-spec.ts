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
    api.emails.enviados.length = 0;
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
      convidadoPor: null,
      conviteAte: null,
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

  describe('pedidos, para quem organiza', () => {
    const pedir = async (codigo: string, ...nomes: string[]) => {
      const pessoas: PessoaDoTeste[] = [];
      for (const nome of nomes) {
        const pessoa = await api.entrar(nome);
        await api.chamar('post', `/partidas/${codigo}/pedido`, pessoa).send(PEDIDO).expect(200);
        api.relogio.avancarMinutos(1);
        pessoas.push(pessoa);
      }
      return pessoas;
    };

    it('vê, aprova na ordem e recusa', async () => {
      const { codigo } = await criada({ vagas: 2, minimo: 2 });
      const rota = `/partidas/${codigo}/pedidos`;
      const [caio, duda, eva] = await pedir(codigo, 'Caio Reis', 'Duda Melo', 'Eva Nunes');

      const lista = await api.chamar('get', rota, ana).expect(200);
      expect(lista.body.pedidos[0]).toEqual({
        pessoa: caio.id,
        nome: 'Caio Reis',
        telefone: '+5549999999999',
        pedidoEm: '2026-12-19T12:00:00.000Z',
        posicoes: ['central'],
        mensagem: 'Sou amiga do Bruno',
        jogosCumpridos: 0,
      });

      const aprovou = await api
        .chamar('post', `${rota}/aprovar`, ana)
        .send({ pessoas: [duda.id, caio.id] })
        .expect(200);
      expect(aprovou.body.partida.situacao).toBe('confirmada');
      expect(aprovou.body.respostas).toMatchObject([
        { pessoa: caio.id, situacao: 'confirmado', por: 'Ana Souza', agora: true },
        { pessoa: duda.id, situacao: 'espera', agora: true },
      ]);
      expect((await api.chamar('get', `/partidas/${codigo}`, caio)).body.orientacoes).toBe(
        'Levar água',
      );

      const recusou = await api
        .chamar('post', `${rota}/recusar`, ana)
        .send({ pessoa: eva.id, motivo: null })
        .expect(200);
      expect(recusou.body).toMatchObject({ pedidos: [], respostas: [{ situacao: 'recusado' }] });
      const deNovo = await api.chamar('post', `/partidas/${codigo}/pedido`, eva).send(PEDIDO);
      expect([deNovo.status, deNovo.body.codigo]).toEqual([422, 'NAO_PODE_PEDIR_DE_NOVO']);
    });

    it('duas aprovações ao mesmo tempo para a última vaga confirmam uma pessoa só', async () => {
      const { codigo } = await criada({ vagas: 2, minimo: 2 });
      const pessoas = await pedir(codigo, 'Caio Reis', 'Duda Melo');
      const respostas = await Promise.all(
        pessoas.map(({ id }) =>
          api.chamar('post', `/partidas/${codigo}/pedidos/aprovar`, ana).send({ pessoas: [id] }),
        ),
      );

      const situacoes = respostas.map(({ body }) => body.respostas[0].situacao as string);
      expect(situacoes.toSorted((a, b) => a.localeCompare(b))).toEqual(['confirmado', 'espera']);
      expect((await api.chamar('get', `/partidas/${codigo}`)).body.quantosConfirmados).toBe(2);
    });

    it('quem não organiza recebe 403, sem telefone nem mensagem (RN-04)', async () => {
      const { codigo } = await criada();
      const [caio] = await pedir(codigo, 'Caio Reis');
      const rota = `/partidas/${codigo}/pedidos`;
      const tentativas = [
        await api.chamar('get', rota, bia),
        await api.chamar('get', rota, caio),
        await api.chamar('post', `${rota}/aprovar`, bia).send({ pessoas: [caio.id] }),
        await api.chamar('post', `${rota}/recusar`, caio).send({ pessoa: caio.id, motivo: null }),
      ];
      for (const { status, text } of tentativas) {
        expect(status).toBe(403);
        expect(text).not.toMatch(/9999|Bruno|Caio/);
      }
      await api.chamar('get', rota).expect(401);
      // Nem a página da partida mostra o telefone ou a mensagem, nem para quem organiza.
      const pagina = await api.chamar('get', `/partidas/${codigo}`, ana);
      expect(pagina.text).not.toMatch(/9999|Bruno/);
    });

    it.each([
      ['aprovar', {}],
      ['aprovar', { pessoas: 'todas' }],
      ['aprovar', { pessoas: ["' OR 1=1"] }],
      ['aprovar', { pessoas: Array.from({ length: 201 }, () => randomUUID()) }],
      ['recusar', { pessoa: 'x', motivo: null }],
      ['recusar', { pessoa: randomUUID() }],
      ['recusar', { pessoa: randomUUID(), motivo: 'feio' }],
    ])('corpo torto em %s: 400 (%#)', async (acao, corpo) => {
      const { codigo } = await criada();
      await api.chamar('post', `/partidas/${codigo}/pedidos/${acao}`, ana).send(corpo).expect(400);
    });
  });

  describe('avisos por e-mail', () => {
    const recebidos = () => api.emails.enviados.map(({ para, assunto }) => [para, assunto]);

    it('quem organiza sabe do pedido, e quem pediu sabe da resposta', async () => {
      const { codigo } = await criada();
      await api.chamar('post', `/partidas/${codigo}/pedido`, bia).send(PEDIDO).expect(200);
      await api.passarRelogio();
      expect(recebidos()).toEqual([
        ['ana@exemplo.com', '1 pedido esperando resposta em Vôlei de quadra, qui 24/12'],
      ]);

      await api
        .chamar('post', `/partidas/${codigo}/pedidos/aprovar`, ana)
        .send({ pessoas: [bia.id] })
        .expect(200);
      await api.passarRelogio();
      await api.passarRelogio();
      expect(recebidos().slice(1)).toEqual([
        ['bia@exemplo.com', 'Sua vaga está confirmada: Vôlei de quadra, qui 24/12 às 20h'],
      ]);
    });

    it('a regra impedida não deixa aviso para trás', async () => {
      const { codigo } = await criada();
      const semPosicao = { ...PEDIDO, posicoes: [] };
      await api.chamar('post', `/partidas/${codigo}/pedido`, bia).send(semPosicao).expect(422);
      expect(await api.passarRelogio()).toEqual({ processadas: 0, falhas: 0 });
    });

    it('pedidos e relógio ao mesmo tempo não travam um ao outro', async () => {
      const { codigo } = await criada();
      const nomes = ['Caio', 'Duda', 'Eva', 'Fabi', 'Gabi', 'Hugo'];
      const pessoas: PessoaDoTeste[] = [];
      for (const nome of nomes) {
        pessoas.push(await api.entrar(nome));
      }
      const passagens: { falhas: number }[] = [];
      const pedidos = await Promise.all(
        pessoas.map(async (pessoa) => {
          const pediu = api.chamar('post', `/partidas/${codigo}/pedido`, pessoa).send(PEDIDO);
          const [{ status }, passagem] = await Promise.all([pediu, api.passarRelogio()]);
          passagens.push(passagem);
          return status;
        }),
      );
      await api.passarRelogio();

      expect(pedidos).toEqual(nomes.map(() => 200));
      expect(passagens.every(({ falhas }) => falhas === 0)).toBe(true);
      expect(recebidos().length).toBeGreaterThan(0);
    });
  });

  it('a lista de jogos não diz nada sobre quem está logado', async () => {
    const { codigo } = await criada();
    await api.chamar('post', `/partidas/${codigo}/pedido`, bia).send(PEDIDO);
    const [jogo] = (await api.chamar('get', '/partidas', bia)).body;
    expect(Object.keys(jogo)).not.toContain('minha');
    expect(Object.keys(jogo)).not.toContain('pedidosPendentes');
  });
});
