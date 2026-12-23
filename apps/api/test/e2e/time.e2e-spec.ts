import { desistenciasTardias } from '../../src/adaptadores/saida/postgres/esquema/desistencias-tardias.js';
import type { NovaPartida, PartidaDaApi, PessoaAchada } from '@voleka/contratos';
import { randomUUID } from 'node:crypto';
import { dadosDaPartida } from '../fakes/partida-de-teste.js';
import { type AppDeTeste, iniciarAppDeTeste, type PessoaDoTeste } from './app-de-teste.js';

describe('Fixos e co-organizadores', () => {
  let api: AppDeTeste;
  let ana: PessoaDoTeste;
  let bia: PessoaDoTeste;
  let caio: PessoaDoTeste;
  let rota: string;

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
    caio = await api.entrar('Caio Reis');
    rota = await criada();
  });

  const criada = async (mudancas: Partial<NovaPartida> = {}): Promise<string> => {
    const corpo = { ...dadosDaPartida(), chave: randomUUID(), ...mudancas };
    const { body } = await api.chamar('post', '/partidas', ana).send(corpo);
    return `/partidas/${(body as PartidaDaApi).codigo}`;
  };
  const ver = async (quem?: PessoaDoTeste): Promise<PartidaDaApi> =>
    (await api.chamar('get', rota, quem)).body;
  const convidar = (quem: PessoaDoTeste, ...pessoas: PessoaDoTeste[]) =>
    api.chamar('post', `${rota}/convites`, quem).send({ pessoas: pessoas.map(({ id }) => id) });

  it('o admin acha a pessoa pelo telefone, convida, e ela confirma com a posição', async () => {
    const busca = { busca: '(49) 99999-9999' };
    const { body } = await api.chamar('post', `${rota}/pessoas`, ana).send(busca).expect(200);
    expect((body as PessoaAchada[]).map(({ nome }) => nome)).toEqual(['Bia Lima', 'Caio Reis']);
    expect(JSON.stringify(body)).not.toMatch(/99999|@exemplo/);

    const convidou = await convidar(ana, bia).expect(200);
    expect(convidou.body).toMatchObject({
      vagasRestantes: 10,
      quantosConfirmados: 1,
      convidados: [{ pessoa: bia.id, nome: 'Bia Lima', eu: false }],
    });
    expect((await ver(bia)).minha).toMatchObject({
      situacao: 'convidado',
      convidadoPor: 'Ana Souza',
      conviteAte: '2026-12-23T23:00:00.000Z',
    });
    expect(await ver(caio)).toMatchObject({ minha: null, convidados: null, vagasRestantes: 10 });
    expect(await ver()).toMatchObject({ convidados: null, coOrganizadores: null, minha: null });
    const minhas = await api.chamar('get', '/minhas-partidas', bia);
    expect(minhas.body.proximas).toHaveLength(1);

    await api.chamar('post', `${rota}/presenca`, bia).send({ posicoes: [] }).expect(422);
    const confirmou = await api
      .chamar('post', `${rota}/presenca`, bia)
      .send({ posicoes: ['central'] })
      .expect(200);
    expect(confirmou.body).toMatchObject({ souConfirmado: true, orientacoes: 'Levar água' });
    expect((await ver(ana)).convidados).toEqual([]);
  });

  it('quem é convidado recebe um e-mail com o prazo para responder (RN-26)', async () => {
    await convidar(ana, bia);
    await api.passarRelogio();
    expect(api.emails.enviados).toMatchObject([
      {
        para: 'bia@exemplo.com',
        assunto: 'Você recebeu um convite para jogar: Vôlei de quadra, qui 24/12 às 20h',
        texto: expect.stringContaining('Sua vaga está guardada até qua 23/12 às 20h.'),
      },
    ]);
  });

  it('o sino mostra o que aconteceu, até a pessoa ler (RN-133)', async () => {
    await api.chamar('get', '/notificacoes').expect(401);
    await api.chamar('get', '/notificacoes/novas').expect(401);
    await api.chamar('post', '/notificacoes/lidas').send({}).expect(401);

    await convidar(ana, bia);
    const doConvite = await api.chamar('get', '/notificacoes', bia).expect(200);
    expect(doConvite.body).toMatchObject([
      { titulo: 'Você recebeu um convite para jogar', nova: true },
    ]);
    await api
      .chamar('post', `${rota}/presenca`, bia)
      .send({ posicoes: ['central'] })
      .expect(200);

    const { body } = await api.chamar('get', '/notificacoes', ana).expect(200);
    expect(body).toEqual([
      {
        id: expect.any(String),
        titulo: 'Bia Lima aceitou o convite',
        jogo: 'Vôlei de quadra, qui 24/12 às 20h',
        rota: rota.replace('/partidas/', '/p/'),
        criadaEm: expect.any(String),
        nova: true,
      },
    ]);
    const novas = async () => (await api.chamar('get', '/notificacoes/novas', ana)).body;
    expect(await novas()).toEqual({ quantas: 1 });
    await api.chamar('post', '/notificacoes/lidas', ana).send({ ate: 'ontem' }).expect(400);
    const lidas = { ate: body[0].criadaEm };
    await api.chamar('post', '/notificacoes/lidas', ana).send(lidas).expect(204);
    expect(await novas()).toEqual({ quantas: 0 });
  });

  it('não vou, e depois pede como qualquer outra pessoa (RN-65)', async () => {
    await convidar(ana, bia);
    const recusou = await api.chamar('delete', `${rota}/presenca`, bia).expect(200);
    expect(recusou.body).toMatchObject({ minha: null, vagasRestantes: 11 });
    const pedido = { posicoes: ['central'], mensagem: '' };
    await api.chamar('post', `${rota}/pedido`, bia).send(pedido).expect(200);
    expect((await ver(bia)).minha?.situacao).toBe('pendente');
  });

  it('cancelar o convite não avisa a pessoa (RN-83)', async () => {
    await convidar(ana, bia);
    await api.chamar('delete', `${rota}/convites/${bia.id}`, ana).expect(200);
    await api.passarRelogio();
    expect(api.emails.enviados).toEqual([]);
    const sino = await api.chamar('get', '/notificacoes', bia).expect(200);
    expect(sino.body).toEqual([]);
    await api
      .chamar('post', `${rota}/presenca`, bia)
      .send({ posicoes: ['central'] })
      .expect(422);
  });

  it('desiste tarde, a fila anda pela oferta, e o removido não volta (RN-47, RN-68 e D-122)', async () => {
    rota = await criada({ vagas: 2, minimo: 2, data: '2026-12-25' });
    const pedido = { posicoes: ['central'], mensagem: '' };
    const aprovar = (quem: PessoaDoTeste) =>
      api
        .chamar('post', `${rota}/pedidos/aprovar`, ana)
        .send({ pessoas: [quem.id] })
        .expect(200);
    for (const quem of [bia, caio]) {
      await api.chamar('post', `${rota}/pedido`, quem).send(pedido).expect(200);
      await aprovar(quem);
    }
    expect((await ver(caio)).minha?.situacao).toBe('espera');

    api.relogio.definir('2026-12-25T12:00:00Z');
    await api
      .chamar('post', `${rota}/desistencia`, bia)
      .send({ justificativa: 'torci o tornozelo' })
      .expect(200);
    const tardias = await api.teste.banco.atual().select().from(desistenciasTardias);
    expect(tardias).toMatchObject([{ pessoaId: bia.id, justificativa: 'torci o tornozelo' }]);

    expect((await ver(ana)).fila).toMatchObject([{ pessoa: caio.id, podeRemover: true }]);
    await api.chamar('post', `${rota}/oferta`, bia).send({ pessoa: caio.id }).expect(403);
    await api.chamar('post', `${rota}/oferta`, ana).send({ pessoa: caio.id }).expect(200);
    await api
      .chamar('post', `${rota}/presenca`, caio)
      .send({ posicoes: ['central'] })
      .expect(200);

    await api.chamar('delete', `${rota}/jogadores/${caio.id}`, bia).expect(403);
    const removeu = await api.chamar('delete', `${rota}/jogadores/${caio.id}`, ana).expect(200);
    expect(removeu.body.quantosConfirmados).toBe(1);
    await api.chamar('post', `${rota}/pedido`, caio).send(pedido).expect(422);
  });

  it('o organizador desiste, e a organização passa adiante (RN-81)', async () => {
    await api.chamar('post', `${rota}/desistencia`, ana).send({ justificativa: '' }).expect(422);
    await api.chamar('post', `${rota}/organizadores`, ana).send({ pessoa: bia.id }).expect(200);
    await api.chamar('post', `${rota}/desistencia`, ana).send({ justificativa: '' }).expect(200);
    expect(await ver(bia)).toMatchObject({ souOrganizador: true, coOrganizadores: [] });
    expect(await ver(ana)).toMatchObject({ souAdmin: false, minha: null });
  });

  it('o convite vence pelo relógio, no prazo para fechar (RN-27)', async () => {
    await convidar(ana, bia);
    api.relogio.definir('2026-12-23T22:59:00Z');
    await api.passarRelogio();
    expect((await ver(bia)).minha?.situacao).toBe('convidado');

    api.relogio.definir('2026-12-23T23:00:00Z');
    expect(await api.passarRelogio()).toMatchObject({ falhas: 0 });
    expect(await ver(ana)).toMatchObject({ convidados: [], vagasRestantes: 11 });
  });

  it('o co-organizador aprova e convida, mas não mexe em quem organiza (RN-22)', async () => {
    const organizadores = `${rota}/organizadores`;
    const adicionou = await api
      .chamar('post', organizadores, ana)
      .send({ pessoa: bia.id })
      .expect(200);
    expect(adicionou.body.coOrganizadores).toEqual([
      { pessoa: bia.id, nome: 'Bia Lima', eu: false },
    ]);
    expect(await ver(bia)).toMatchObject({ souAdmin: true, souOrganizador: false });

    const pedido = { posicoes: ['central'], mensagem: '' };
    await api.chamar('post', `${rota}/pedido`, caio).send(pedido).expect(200);
    await api.passarRelogio();
    expect(api.emails.enviados.map(({ para }) => para).toSorted()).toEqual([
      'ana@exemplo.com',
      'bia@exemplo.com',
    ]);
    await api
      .chamar('post', `${rota}/pedidos/aprovar`, bia)
      .send({ pessoas: [caio.id] })
      .expect(200);

    await api.chamar('post', organizadores, bia).send({ pessoa: caio.id }).expect(403);
    await api.chamar('delete', `${organizadores}/${ana.id}`, bia).expect(403);
    const saiu = await api.chamar('delete', `${organizadores}/${bia.id}`, bia).expect(200);
    expect(saiu.body).toMatchObject({ souAdmin: false, coOrganizadores: null });
    await api.chamar('get', `${rota}/pedidos`, bia).expect(403);
  });

  it('quem não organiza não busca nem convida, e sem login nada abre', async () => {
    await api.chamar('post', `${rota}/pessoas`, bia).send({ busca: '' }).expect(403);
    await convidar(bia, caio).expect(403);
    await api.chamar('delete', `${rota}/convites/${caio.id}`, bia).expect(403);
    for (const [metodo, caminho] of [
      ['post', 'pessoas'],
      ['post', 'convites'],
      ['post', 'presenca'],
      ['delete', 'presenca'],
      ['post', 'organizadores'],
      ['delete', `organizadores/${bia.id}`],
    ] as const) {
      await api.chamar(metodo, `${rota}/${caminho}`).expect(401);
    }
  });

  it('o que não é pessoa é recusado, e quem não existe é ignorado', async () => {
    const convites = `${rota}/convites`;
    await api.chamar('post', convites, ana).send({ pessoas: 'bia' }).expect(400);
    await api
      .chamar('post', convites, ana)
      .send({ pessoas: ['bia'] })
      .expect(400);
    await api.chamar('delete', `${convites}/bia`, ana).expect(400);
    const resposta = await convidar(ana, { id: randomUUID(), token: '' }).expect(200);
    expect(resposta.body.convidados).toEqual([]);
    await api
      .chamar('post', `${rota}/organizadores`, ana)
      .send({ pessoa: randomUUID() })
      .expect(200);
  });

  it('o que foi buscado nunca aparece nos registros', async () => {
    const registro: string[] = [];
    const anotar = (texto: unknown) => registro.push(String(texto)) > 0;
    const espioes = [
      vi.spyOn(process.stdout, 'write').mockImplementation(anotar),
      vi.spyOn(process.stderr, 'write').mockImplementation(anotar),
    ];
    const buscar = (caminho: string, busca: unknown) =>
      api.chamar('post', `${caminho}/pessoas`, ana).send({ busca });
    const respostas = [
      await buscar(rota, '(49) 98888-0000'),
      await buscar(rota, ['(49) 98888-0000']),
      await buscar('/partidas/naoexiste2', '(49) 98888-0000'),
    ];
    await api.teste.banco.atual().execute('ALTER TABLE pessoas RENAME TO pessoas_fora');
    const quebrou = await buscar(rota, '(49) 98888-0000');
    await api.teste.banco.atual().execute('ALTER TABLE pessoas_fora RENAME TO pessoas');
    espioes.forEach((espiao) => espiao.mockRestore());

    expect(respostas.map(({ status }) => status)).toEqual([200, 400, 404]);
    expect(quebrou.status).toBe(500);
    expect(registro.join('')).toContain('42P01');
    expect(registro.join('')).not.toMatch(/98888/);
  });

  it('no 31º telefone da hora, pede para esperar (D-106)', async () => {
    const busca = () =>
      api.chamar('post', `${rota}/pessoas`, ana).send({ busca: '(49) 98888-0000' });
    for (let i = 0; i < 30; i++) {
      await busca().expect(200);
    }
    const { body } = await busca().expect(429);
    expect(body.codigo).toBe('MUITAS_BUSCAS');
  });
});
