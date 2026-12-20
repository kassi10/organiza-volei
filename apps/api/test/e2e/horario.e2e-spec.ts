import type { MeuHorario, NovaPartida, OutroJogo, PartidaDaApi } from '@voleka/contratos';
import { randomUUID } from 'node:crypto';
import { dadosDaPartida } from '../fakes/partida-de-teste.js';
import { type AppDeTeste, iniciarAppDeTeste, type PessoaDoTeste } from './app-de-teste.js';

describe('Uma partida por horário', () => {
  let api: AppDeTeste;
  let ana: PessoaDoTeste;
  let bia: PessoaDoTeste;
  let caio: PessoaDoTeste;
  /** A da Ana é às 20h, e a do Caio, às 19h do mesmo dia. */
  let daAna: string;
  let doCaio: string;

  beforeAll(async () => {
    api = await iniciarAppDeTeste();
  });

  afterAll(async () => {
    await api?.parar();
  });

  beforeEach(async () => {
    await api.teste.limpar();
    api.emails.enviados.length = 0;
    ana = await api.entrar('Ana Souza');
    bia = await api.entrar('Bia Lima');
    caio = await api.entrar('Caio Reis');
    daAna = await criada(ana);
    doCaio = await criada(caio, { hora: '19:00' });
  });

  const corpo = (mudancas: Partial<NovaPartida> = {}): NovaPartida => ({
    ...dadosDaPartida(),
    chave: randomUUID(),
    ...mudancas,
  });
  const criada = async (quem: PessoaDoTeste, mudancas: Partial<NovaPartida> = {}) => {
    const { body } = await api.chamar('post', '/partidas', quem).send(corpo(mudancas));
    return (body as PartidaDaApi).codigo;
  };
  const ver = async (codigo: string, quem?: PessoaDoTeste): Promise<PartidaDaApi> =>
    (await api.chamar('get', `/partidas/${codigo}`, quem)).body;
  const mandar = (codigo: string, acao: string, quem: PessoaDoTeste, dados: object) =>
    api.chamar('post', `/partidas/${codigo}/${acao}`, quem).send(dados);
  const PEDIDO = { posicoes: ['central'], mensagem: '' };
  const convidar = (codigo: string, quem: PessoaDoTeste) =>
    mandar(codigo, 'convites', quem, { pessoas: [bia.id] }).expect(200);
  const confirmar = (codigo: string) => mandar(codigo, 'presenca', bia, { posicoes: ['central'] });
  const jogo = (codigo: string, inicio: string, situacao: OutroJogo['situacao']): OutroJogo => ({
    codigo,
    modalidade: 'quadra',
    formato: '6x6',
    inicio,
    duracaoMin: 120,
    situacao,
  });

  it('quem confirma numa sai da outra, é avisada e não pede mais nela (RN-35 e RN-37)', async () => {
    await mandar(doCaio, 'pedido', bia, PEDIDO).expect(200);
    await convidar(daAna, ana);
    const esperando = jogo(doCaio, '2026-12-24T22:00:00.000Z', 'pendente');
    expect(await ver(daAna, bia)).toMatchObject({ outroJogo: null, vaiSairDe: [esperando] });

    const { body } = await confirmar(daAna).expect(200);
    expect(body).toMatchObject({ souConfirmado: true, outroJogo: null, vaiSairDe: [] });
    const joga = jogo(daAna, '2026-12-24T23:00:00.000Z', 'confirmado');
    expect(await ver(doCaio, bia)).toMatchObject({ minha: null, outroJogo: joga, vaiSairDe: [] });

    const recusado = await mandar(doCaio, 'pedido', bia, PEDIDO).expect(422);
    expect(recusado.body).toEqual({
      codigo: 'JA_JOGA_NO_HORARIO',
      mensagem: 'Você já está confirmado em outra partida nesse horário.',
    });
    await api.passarRelogio();
    const paraBia = api.emails.enviados.filter(({ para }) => para === 'bia@exemplo.com');
    expect(paraBia.map(({ assunto }) => assunto)).toEqual([
      'Você saiu de 1 partida: Vôlei de quadra, qui 24/12 às 19h',
    ]);
  });

  it('a aprovação conta a saída no mesmo e-mail, e o outro organizador não sabe por quê', async () => {
    await mandar(doCaio, 'pedido', bia, PEDIDO).expect(200);
    await mandar(daAna, 'pedido', bia, PEDIDO).expect(200);
    await mandar(daAna, 'pedidos/aprovar', ana, { pessoas: [bia.id] }).expect(200);

    const resposta = await mandar(doCaio, 'pedidos/aprovar', caio, { pessoas: [bia.id] });
    expect(resposta.body.respostas).toEqual([
      {
        pessoa: bia.id,
        nome: 'Bia Lima',
        situacao: 'cancelado',
        por: null,
        em: null,
        agora: false,
      },
    ]);
    expect(JSON.stringify(resposta.body)).not.toContain(daAna);

    await api.passarRelogio();
    const paraBia = api.emails.enviados.filter(({ para }) => para === 'bia@exemplo.com');
    expect(paraBia).toHaveLength(1);
    expect(paraBia[0].texto).toContain('você saiu de: Vôlei de quadra, qui 24/12 às 19h.');
  });

  it('o organizador convida quem já joga, e não vê em que outra partida (D-115)', async () => {
    await convidar(doCaio, caio);
    await confirmar(doCaio).expect(200);
    const { body } = await convidar(daAna, ana);
    expect(body).toMatchObject({ outroJogo: null, vaiSairDe: [] });
    expect(JSON.stringify(body)).not.toContain(doCaio);
    expect(JSON.stringify(await ver(daAna, ana))).not.toContain(doCaio);
    await confirmar(daAna).expect(422);
    expect((await ver(daAna, bia)).outroJogo).toMatchObject({ codigo: doCaio });
  });

  describe('o horário de quem está criando (RN-60)', () => {
    const horario = (quem: PessoaDoTeste | undefined, consulta: string) =>
      api.chamar('get', `/meu-horario?${consulta}`, quem);
    const QUINTA = 'data=2026-12-24&hora=20:30&duracaoMin=60';

    it('diz onde a pessoa já joga, e a criação jogando é recusada', async () => {
      const { body } = await horario(ana, QUINTA).expect(200);
      expect(body).toEqual({
        outroJogo: jogo(daAna, '2026-12-24T23:00:00.000Z', 'confirmado'),
        vaiSairDe: [],
      } satisfies MeuHorario);
      const recusada = await api.chamar('post', '/partidas', ana).send(corpo({ hora: '20:30' }));
      expect([recusada.status, recusada.body.codigo]).toEqual([422, 'JA_JOGA_NO_HORARIO']);
      const semJogar = corpo({ hora: '20:30', organizadorJoga: false, posicoes: [] });
      await api.chamar('post', '/partidas', ana).send(semJogar).expect(201);
    });

    it('diz de onde a pessoa vai sair', async () => {
      await convidar(doCaio, caio);
      const { body } = await horario(bia, QUINTA).expect(200);
      expect(body).toEqual({
        outroJogo: null,
        vaiSairDe: [jogo(doCaio, '2026-12-24T22:00:00.000Z', 'convidado')],
      } satisfies MeuHorario);
      await api
        .chamar('post', '/partidas', bia)
        .send(corpo({ hora: '20:30' }))
        .expect(201);
      expect((await ver(doCaio, bia)).minha).toBeNull();
    });

    it('sem login, 401; com algo faltando, 400; e o horário que não serve, 422', async () => {
      await horario(undefined, QUINTA).expect(401);
      await horario(ana, 'data=2026-12-24').expect(400);
      await horario(ana, `${QUINTA}&data=2026-12-25`).expect(400);
      for (const consulta of [
        'data=2026-02-30&hora=20:30&duracaoMin=60',
        'data=2026-12-24&hora=20:30&duracaoMin=abc',
        'data=2026-12-24&hora=20:30&duracaoMin=',
      ]) {
        await horario(ana, consulta).expect(422);
      }
    });
  });
});
